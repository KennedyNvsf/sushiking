-- Reservations: tables, opening hours, closures, settings, bookings and live availability
-- (ticket #8; reservations-technical-spec.md with the decisions-log overrides: same day only,
-- max 4 online, 15 bookable + 5 walk-in tables, 30-minute arrival slots, Livre / Quase cheio /
-- Esgotado; single tenant, so no business_id; personal data removed 2 days after the visit).
--
-- Model (spec §2): guests book an arrival time, not a duration. A booking is expected to hold a
-- table for est_stay_min (forecast only, never shown or enforced). Availability for an arrival
-- time = bookable tables that fit the party, minus the tables that the bookings overlapping that
-- time would need, assigned largest party first to the smallest table that fits. Conservative:
-- two bookings that don't overlap each other still count separately, so we never overbook.
-- Live table occupancy (open sessions) joins the sum with #12.
--
-- Writes go through create_reservation() only. It takes one advisory lock per restaurant day:
-- bookings overlap across slots (a 19:00 and a 19:30 booking compete for the same tables), so a
-- per-slot lock would not stop overbooking. One restaurant's volume makes the day lock cheap.

create type public.service as enum ('almoco', 'jantar');
create type public.reservation_status as enum ('confirmed', 'seated', 'completed', 'cancelled', 'no_show');
create type public.reservation_source as enum ('web', 'staff', 'phone');
create type public.slot_status as enum ('livre', 'quase_cheio', 'esgotado');

comment on type public.reservation_status is
  'confirmed → seated (Chegou/Sentar) → completed (Libertar mesa); or cancelled (guest link, Gerente); or no_show (+15 min, #9).';

-- ── Tables ─────────────────────────────────────────────────────────────────────────────────
create table public.tables (
  id uuid primary key default gen_random_uuid(),
  label text not null unique
    constraint tables_label_not_blank check (length(btrim(label)) > 0),
  seats smallint not null
    constraint tables_seats_range check (seats between 1 and 20),
  -- Walk-in tables are never offered online (decisions log 11 Dec: 5 of 20).
  is_bookable boolean not null default true,
  position smallint not null
    constraint tables_position_positive check (position > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.tables is 'The dining room tables. is_bookable = offered online; the rest are kept for walk-ins.';

create trigger tables_set_updated_at
  before update on public.tables
  for each row execute function public.set_updated_at();

-- ── Opening hours, closures, settings ───────────────────────────────────────────────────────
-- One row per weekday and service. A weekday without rows is a closing day (to confirm with the
-- client). Times are Lisbon local times; slots are generated from them per date (DST-safe).
create table public.service_periods (
  weekday smallint not null
    constraint service_periods_weekday_iso check (weekday between 1 and 7), -- ISO: 1 = Monday
  service public.service not null,
  opens_at time not null,
  closes_at time not null,
  last_arrival time not null,
  primary key (weekday, service),
  constraint service_periods_times_ordered check (opens_at <= last_arrival and last_arrival < closes_at)
);

comment on table public.service_periods is
  'Opening hours per ISO weekday and service, Lisbon local time. Arrival slots run from opens_at to last_arrival.';

create table public.closures (
  day date primary key,
  reason text,
  created_at timestamptz not null default now()
);

comment on table public.closures is 'Whole days without online bookings (holidays, private events).';

-- One row (id is always true).
create table public.restaurant_settings (
  id boolean primary key default true constraint restaurant_settings_single_row check (id),
  slot_interval_min smallint not null default 30
    constraint restaurant_settings_slot_interval check (slot_interval_min between 5 and 120),
  est_stay_min smallint not null default 100
    constraint restaurant_settings_est_stay check (est_stay_min between 15 and 360),
  max_party_online smallint not null default 4
    constraint restaurant_settings_max_party check (max_party_online between 1 and 20),
  -- tables_left at or below this shows "Quase cheio"; 0 is "Esgotado".
  quase_cheio_max smallint not null default 2
    constraint restaurant_settings_quase_cheio check (quase_cheio_max >= 1),
  no_show_grace_min smallint not null default 15,
  hold_window_min smallint not null default 15,
  updated_at timestamptz not null default now()
);

comment on table public.restaurant_settings is 'Booking rules (spec §2). Seed data; no admin UI yet.';

create trigger restaurant_settings_set_updated_at
  before update on public.restaurant_settings
  for each row execute function public.set_updated_at();

-- The rules row and the opening hours are configuration, not demo data: the booking functions
-- need them. Hours are the client's (12–15, 19–23); last arrivals 14:00 / 21:30 are examples
-- until the client confirms them, and so is opening every day (closing days pending).
insert into public.restaurant_settings default values;

insert into public.service_periods (weekday, service, opens_at, closes_at, last_arrival)
select d, s.service, s.opens_at, s.closes_at, s.last_arrival
from generate_series(1, 7) as d
cross join (values
  ('almoco'::public.service, time '12:00', time '15:00', time '14:00'),
  ('jantar'::public.service, time '19:00', time '23:00', time '21:30')
) as s(service, opens_at, closes_at, last_arrival);

-- ── Reservations ────────────────────────────────────────────────────────────────────────────
create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  -- Shown on the Confirmado screen and read out on the phone: 6 characters, no 0/O/1/I.
  code text not null unique
    constraint reservations_code_format check (code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  arrival_at timestamptz not null,
  party_size smallint not null
    constraint reservations_party_size_range check (party_size between 1 and 40),
  status public.reservation_status not null default 'confirmed',
  source public.reservation_source not null,
  table_id uuid references public.tables (id) on delete restrict,
  -- Personal data: removed 2 days after the booking date (ADR-008), then anonymised_at is set.
  guest_name text,
  phone_e164 text
    constraint reservations_phone_format check (phone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  email text
    constraint reservations_email_format check (
      email is null or (length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')
    ),
  notes text
    constraint reservations_notes_length check (length(notes) <= 300),
  -- SHA-256 of the manage (cancel) token; the token itself is shown once and never stored.
  manage_token_hash text unique,
  consent_at timestamptz,
  anonymised_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reservations_guest_until_anonymised check (
    anonymised_at is not null
    or (guest_name is not null and length(btrim(guest_name)) between 1 and 80 and phone_e164 is not null)
  ),
  constraint reservations_web_needs_consent check (source <> 'web' or consent_at is not null)
);

comment on table public.reservations is
  'Bookings. No anonymous access: guests book through create_reservation(). Personal data anonymised 2 days after the visit.';

-- Availability scans a day's active bookings by arrival time.
create index reservations_arrival_at_idx on public.reservations (arrival_at)
  where status in ('confirmed', 'seated');
create index reservations_table_id_idx on public.reservations (table_id);

create trigger reservations_set_updated_at
  before update on public.reservations
  for each row execute function public.set_updated_at();

-- ── Public availability (no personal data) ──────────────────────────────────────────────────
-- Today's arrival slots × party sizes 1..max_party_online. The website reads only this table
-- (and #9 subscribes to it through Realtime). Rebuilt by triggers and every 5 minutes.
create table public.slot_availability (
  arrival_at timestamptz not null,
  party_size smallint not null,
  service public.service not null,
  tables_left smallint not null,
  status public.slot_status not null,
  primary key (arrival_at, party_size)
);

comment on table public.slot_availability is
  'Public: today''s arrival slots per party size with tables left and Livre / Quase cheio / Esgotado. No personal data.';

-- ── Access ──────────────────────────────────────────────────────────────────────────────────
alter table public.tables enable row level security;
alter table public.service_periods enable row level security;
alter table public.closures enable row level security;
alter table public.restaurant_settings enable row level security;
alter table public.reservations enable row level security;
alter table public.slot_availability enable row level security;

revoke all on public.tables, public.service_periods, public.closures, public.restaurant_settings,
  public.reservations, public.slot_availability from anon, authenticated;

create policy "Availability is public"
  on public.slot_availability for select
  to anon, authenticated
  using (true);
grant select on public.slot_availability to anon, authenticated;

-- Staff read the floor and the rules (brief §3). Changes go through functions in #9 / #16 / #17.
create policy "Staff read tables"
  on public.tables for select to authenticated
  using ((select private.staff_role()) in ('cozinha', 'sala', 'gerente'));
create policy "Staff read service periods"
  on public.service_periods for select to authenticated
  using ((select private.staff_role()) in ('sala', 'gerente'));
create policy "Staff read closures"
  on public.closures for select to authenticated
  using ((select private.staff_role()) in ('sala', 'gerente'));
create policy "Staff read settings"
  on public.restaurant_settings for select to authenticated
  using ((select private.staff_role()) in ('sala', 'gerente'));
-- Bookings hold personal data: Sala and Gerente only (brief §3 matrix), never Cozinha.
create policy "Sala and Gerente read reservations"
  on public.reservations for select to authenticated
  using ((select private.staff_role()) in ('sala', 'gerente'));

grant select on public.tables, public.service_periods, public.closures,
  public.restaurant_settings, public.reservations to authenticated;

-- ── Time helpers ────────────────────────────────────────────────────────────────────────────
create or replace function private.lisbon_day(p_at timestamptz)
returns date
language sql
stable
set search_path = ''
as $$ select (p_at at time zone 'Europe/Lisbon')::date $$;

-- The day's arrival slots, as instants. A local time on a date in Lisbon → timestamptz.
create or replace function private.day_slots(p_day date)
returns table (arrival_at timestamptz, service public.service)
language sql
stable
set search_path = ''
as $$
  select t.local_time at time zone 'Europe/Lisbon', sp.service
  from public.service_periods sp
  cross join public.restaurant_settings s
  cross join lateral generate_series(
    p_day + sp.opens_at, p_day + sp.last_arrival, make_interval(mins => s.slot_interval_min)
  ) as t(local_time)
  where sp.weekday = extract(isodow from p_day)
    and not exists (select 1 from public.closures c where c.day = p_day)
  order by 1
$$;

-- ── Availability ────────────────────────────────────────────────────────────────────────────
-- Bookable tables still free for p_party at p_arrival: the bookings overlapping that time take
-- tables first (largest party → smallest table that fits).
create or replace function private.tables_left(p_arrival timestamptz, p_party smallint)
returns smallint
language plpgsql
stable
set search_path = ''
as $$
declare
  v_stay interval;
  v_seats smallint[];
  v_used boolean[];
  v_booking record;
  v_i integer;
  v_left smallint := 0;
begin
  select make_interval(mins => est_stay_min) into v_stay from public.restaurant_settings;

  select coalesce(array_agg(seats order by seats, position), '{}')
    into v_seats
    from public.tables
    where is_bookable;
  v_used := array_fill(false, array[cardinality(v_seats)]);

  for v_booking in
    select party_size
    from public.reservations
    where status in ('confirmed', 'seated')
      and arrival_at > p_arrival - v_stay
      and arrival_at < p_arrival + v_stay
    order by party_size desc
  loop
    for v_i in 1 .. cardinality(v_seats) loop
      if not v_used[v_i] and v_seats[v_i] >= v_booking.party_size then
        v_used[v_i] := true;
        exit;
      end if;
    end loop;
  end loop;

  for v_i in 1 .. cardinality(v_seats) loop
    if not v_used[v_i] and v_seats[v_i] >= p_party then
      v_left := v_left + 1;
    end if;
  end loop;
  return v_left;
end;
$$;

create or replace function private.slot_status(p_tables_left smallint)
returns public.slot_status
language sql
stable
set search_path = ''
as $$
  select case
    when p_tables_left <= 0 then 'esgotado'::public.slot_status
    when p_tables_left <= (select quase_cheio_max from public.restaurant_settings) then 'quase_cheio'
    else 'livre'
  end
$$;

-- Rebuilds slot_availability for one day (today in Lisbon by default). security definer: it is
-- called from triggers fired by staff and by create_reservation, and writes a table nobody else
-- may write.
create or replace function private.refresh_slot_availability(p_day date default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_day date := coalesce(p_day, private.lisbon_day(now()));
begin
  -- The table only ever holds one day.
  delete from public.slot_availability where true;

  insert into public.slot_availability (arrival_at, party_size, service, tables_left, status)
  select ds.arrival_at, p.size, ds.service, l.tables_left, private.slot_status(l.tables_left)
  from private.day_slots(v_day) ds
  cross join public.restaurant_settings s
  cross join lateral generate_series(1, s.max_party_online) as p(size)
  cross join lateral (select private.tables_left(ds.arrival_at, p.size::smallint) as tables_left) l;
end;
$$;

create or replace function private.refresh_slot_availability_trigger()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.refresh_slot_availability();
  return null;
end;
$$;

create trigger reservations_refresh_availability
  after insert or update or delete on public.reservations
  for each statement execute function private.refresh_slot_availability_trigger();
create trigger tables_refresh_availability
  after insert or update or delete on public.tables
  for each statement execute function private.refresh_slot_availability_trigger();
create trigger service_periods_refresh_availability
  after insert or update or delete on public.service_periods
  for each statement execute function private.refresh_slot_availability_trigger();
create trigger closures_refresh_availability
  after insert or update or delete on public.closures
  for each statement execute function private.refresh_slot_availability_trigger();
create trigger restaurant_settings_refresh_availability
  after insert or update on public.restaurant_settings
  for each statement execute function private.refresh_slot_availability_trigger();

-- ── Booking ─────────────────────────────────────────────────────────────────────────────────
create or replace function private.new_reservation_code()
returns text
language sql
volatile
set search_path = ''
as $$
  -- 32 symbols, so byte % 32 is uniform.
  select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + get_byte(r.bytes, i) % 32, 1), '' order by i)
  from (select extensions.gen_random_bytes(6) as bytes) r
  cross join generate_series(0, 5) as i
$$;

/*
 * The booking itself, with the clock as a parameter so tests are deterministic. Same day only
 * (Lisbon), a real slot in the future, not a closure, party within max_party_online for web
 * bookings, a table left after the day lock. Errors (SQLSTATE → the app's Portuguese messages):
 *   P0409 no table left · 22023 invalid input (slot, party, consent) · 23514 a constraint.
 * Returns the id, the booking code and the manage token (shown once; only its hash is stored).
 */
create or replace function private.book_table(
  p_arrival timestamptz,
  p_party smallint,
  p_name text,
  p_phone text,
  p_source public.reservation_source,
  p_now timestamptz,
  p_consent boolean default false,
  p_email text default null,
  p_notes text default null
)
returns table (reservation_id uuid, code text, manage_token text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_day date := private.lisbon_day(p_now);
  v_settings public.restaurant_settings;
  v_token text := encode(extensions.gen_random_bytes(32), 'hex');
  v_code text;
  v_id uuid;
begin
  select * into v_settings from public.restaurant_settings;

  if private.lisbon_day(p_arrival) <> v_day or p_arrival <= p_now then
    raise exception 'arrival must be later today' using errcode = '22023';
  end if;
  if not exists (select 1 from private.day_slots(v_day) ds where ds.arrival_at = p_arrival) then
    raise exception 'not an arrival slot' using errcode = '22023';
  end if;
  if p_party is null or p_party < 1
     or (p_source = 'web' and p_party > v_settings.max_party_online) then
    raise exception 'party size out of range' using errcode = '22023';
  end if;
  if p_source = 'web' and p_consent is not true then
    raise exception 'consent is required' using errcode = '22023';
  end if;

  -- One booking at a time per restaurant day (see the header): the check and the insert below
  -- can't interleave with another booking's.
  perform pg_advisory_xact_lock(hashtextextended('sushiking:reservations:' || v_day::text, 0));

  if private.tables_left(p_arrival, p_party) < 1 then
    raise exception 'no table left for this slot' using errcode = 'P0409';
  end if;

  loop
    v_code := private.new_reservation_code();
    exit when not exists (select 1 from public.reservations r where r.code = v_code);
  end loop;

  insert into public.reservations
    (code, arrival_at, party_size, source, guest_name, phone_e164, email, notes,
     manage_token_hash, consent_at)
  values
    (v_code, p_arrival, p_party, p_source, btrim(p_name), p_phone,
     nullif(btrim(lower(p_email)), ''), nullif(btrim(p_notes), ''),
     encode(extensions.digest(v_token, 'sha256'), 'hex'),
     case when p_consent then p_now end)
  returning id into v_id;

  return query select v_id, v_code, v_token;
end;
$$;

revoke all on function private.book_table(
  timestamptz, smallint, text, text, public.reservation_source, timestamptz, boolean, text, text
) from public, anon, authenticated;

-- The website's entry point (the /reservar Server Action, #9). Always a web booking, now.
create or replace function public.create_reservation(
  p_arrival timestamptz,
  p_party smallint,
  p_name text,
  p_phone text,
  p_consent boolean,
  p_email text default null,
  p_notes text default null
)
returns table (reservation_id uuid, code text, manage_token text)
language sql
security definer
set search_path = ''
as $$
  select * from private.book_table(
    p_arrival, p_party, p_name, p_phone, 'web', now(), p_consent, p_email, p_notes
  )
$$;

revoke all on function public.create_reservation(
  timestamptz, smallint, text, text, boolean, text, text
) from public;
grant execute on function public.create_reservation(
  timestamptz, smallint, text, text, boolean, text, text
) to anon, authenticated;

-- ── Retention and housekeeping (pg_cron) ────────────────────────────────────────────────────
-- ADR-008: personal data removed 2 days after the booking date. The row stays (anonymised) so
-- history and availability remain consistent (brief §4).
create or replace function private.anonymise_reservations()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.reservations
  set guest_name = null, phone_e164 = null, email = null, notes = null,
      manage_token_hash = null, anonymised_at = now()
  where anonymised_at is null
    and private.lisbon_day(arrival_at) < private.lisbon_day(now()) - 2;
$$;

revoke all on function private.anonymise_reservations() from public, anon, authenticated;
revoke all on function private.refresh_slot_availability(date) from public, anon, authenticated;

select cron.schedule('anonymise-reservations', '30 3 * * *', $$ select private.anonymise_reservations() $$);
-- Rolls the public slots over to the new day and keeps them current.
select cron.schedule('refresh-slot-availability', '*/5 * * * *', $$ select private.refresh_slot_availability() $$);
