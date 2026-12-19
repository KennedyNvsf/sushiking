-- Booking actions (ticket #9): rate limits on create_reservation, the guest's cancel link,
-- the no-show job and live availability over Realtime.

-- ── Live availability ───────────────────────────────────────────────────────────────────────
-- Rewrite the refresh so only rows that changed are touched: Realtime then sends a handful of
-- events per booking instead of a delete and an insert for every slot.
create or replace function private.refresh_slot_availability(p_day date default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_day date := coalesce(p_day, private.lisbon_day(now()));
begin
  with fresh as (
    select ds.arrival_at, p.size::smallint as party_size, ds.service, l.tables_left,
           private.slot_status(l.tables_left) as status
    from private.day_slots(v_day) ds
    cross join public.restaurant_settings s
    cross join lateral generate_series(1, s.max_party_online) as p(size)
    cross join lateral (select private.tables_left(ds.arrival_at, p.size::smallint) as tables_left) l
  ),
  -- The table only ever holds one day: drop what is no longer a slot (yesterday, a closure).
  gone as (
    delete from public.slot_availability sa
    where not exists (
      select 1 from fresh f where f.arrival_at = sa.arrival_at and f.party_size = sa.party_size
    )
  )
  insert into public.slot_availability as sa (arrival_at, party_size, service, tables_left, status)
  select arrival_at, party_size, service, tables_left, status from fresh
  on conflict (arrival_at, party_size) do update
    set service = excluded.service, tables_left = excluded.tables_left, status = excluded.status
    where (sa.service, sa.tables_left, sa.status) is distinct from
          (excluded.service, excluded.tables_left, excluded.status);
end;
$$;

revoke all on function private.refresh_slot_availability(date) from public, anon, authenticated;

-- The website subscribes to this table (public read, no personal data). The publication exists
-- on Supabase; guarded so plain Postgres (and CI without Realtime) still migrates.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'slot_availability'
     ) then
    alter publication supabase_realtime add table public.slot_availability;
  end if;
end;
$$;

-- ── Booking with rate limits ────────────────────────────────────────────────────────────────
/*
 * Replaces the #8 entry point: same booking, now behind rate limits (spec §7: per IP and per
 * phone). p_client_key is a SHA-256 of the visitor's IP made by the Server Action; the phone is
 * hashed here so rate_limits never holds one. Limits: 5 attempts per client per 10 minutes,
 * 3 bookings per phone per day, 60 per hour in total. Over the limit: P0429.
 */
drop function public.create_reservation(timestamptz, smallint, text, text, boolean, text, text);

create or replace function public.create_reservation(
  p_arrival timestamptz,
  p_party smallint,
  p_name text,
  p_phone text,
  p_consent boolean,
  p_client_key text,
  p_email text default null,
  p_notes text default null
)
returns table (reservation_id uuid, code text, manage_token text)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_client_key is null or length(p_client_key) not between 16 and 128 then
    raise exception 'invalid client key' using errcode = '22023';
  end if;
  if not private.hit_rate_limit('booking:' || p_client_key, interval '10 minutes', 5)
     or not private.hit_rate_limit(
          'booking-phone:' || encode(extensions.digest(coalesce(p_phone, ''), 'sha256'), 'hex'),
          interval '1 day', 3)
     or not private.hit_rate_limit('booking:all', interval '1 hour', 60) then
    raise exception 'too many bookings' using errcode = 'P0429';
  end if;

  return query
    select * from private.book_table(
      p_arrival, p_party, p_name, p_phone, 'web', now(), p_consent, p_email, p_notes
    );
end;
$$;

revoke all on function public.create_reservation(
  timestamptz, smallint, text, text, boolean, text, text, text
) from public;
grant execute on function public.create_reservation(
  timestamptz, smallint, text, text, boolean, text, text, text
) to anon, authenticated;

-- ── The guest's manage link ─────────────────────────────────────────────────────────────────
-- The link carries the token shown once on Confirmado; we only store its SHA-256. Reading
-- returns no personal data beyond the first name, so a leaked link reveals little.
create or replace function public.reservation_by_token(p_token text)
returns table (
  code text,
  arrival_at timestamptz,
  party_size smallint,
  status public.reservation_status,
  first_name text,
  cancellable boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select r.code, r.arrival_at, r.party_size, r.status,
         split_part(btrim(r.guest_name), ' ', 1),
         r.status = 'confirmed' and r.arrival_at > now()
  from public.reservations r
  where p_token ~ '^[0-9a-f]{64}$'
    and r.manage_token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
$$;

revoke all on function public.reservation_by_token(text) from public;
grant execute on function public.reservation_by_token(text) to anon, authenticated;

/*
 * Cancels a confirmed booking that hasn't started. Errors: P0404 unknown link,
 * 22023 no longer cancellable (already cancelled, seated, no-show or in the past).
 */
create or replace function private.cancel_by_token(p_token text, p_now timestamptz)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_status public.reservation_status;
  v_arrival timestamptz;
  v_code text;
begin
  select r.id, r.status, r.arrival_at, r.code into v_id, v_status, v_arrival, v_code
  from public.reservations r
  where p_token ~ '^[0-9a-f]{64}$'
    and r.manage_token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
  for update;

  if v_id is null then
    raise exception 'unknown manage link' using errcode = 'P0404';
  end if;
  if v_status <> 'confirmed' or v_arrival <= p_now then
    raise exception 'booking can no longer be cancelled' using errcode = '22023';
  end if;

  update public.reservations set status = 'cancelled' where id = v_id;
  return v_code;
end;
$$;

revoke all on function private.cancel_by_token(text, timestamptz) from public, anon, authenticated;

create or replace function public.cancel_reservation(p_token text)
returns text
language sql
security definer
set search_path = ''
as $$ select private.cancel_by_token(p_token, now()) $$;

revoke all on function public.cancel_reservation(text) from public;
grant execute on function public.cancel_reservation(text) to anon, authenticated;

-- ── No-show (spec §4) ───────────────────────────────────────────────────────────────────────
-- A confirmed booking not seated no_show_grace_min (15) after its arrival is released, which
-- frees its table at once (the statement trigger refreshes availability). Every minute.
create or replace function private.mark_no_shows(p_now timestamptz default now())
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  update public.reservations r
  set status = 'no_show'
  from public.restaurant_settings s
  where r.status = 'confirmed'
    and r.arrival_at + make_interval(mins => s.no_show_grace_min) <= p_now;
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function private.mark_no_shows(timestamptz) from public, anon, authenticated;

select cron.schedule('mark-no-shows', '* * * * *', $$ select private.mark_no_shows() $$);
