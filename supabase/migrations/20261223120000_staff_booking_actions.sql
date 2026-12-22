-- Staff booking actions (ticket #51; brief §3 matrix, reservations spec §3–4).
-- Sala and Gerente: mark arrived (Chegou → seated), undo it, undo a no-show, phone bookings.
-- Gerente only: cancel, mark a no-show by hand (the automatic one at +15 min stays, #9).
-- Every action is a security-definer function that checks the staff_role claim, takes the clock as
-- a parameter in its private core (deterministic tests), and lets the statement trigger refresh
-- public availability.

create or replace function private.require_staff(p_roles text[])
returns void
language plpgsql
stable
set search_path = ''
as $$
begin
  if coalesce(private.staff_role(), '') <> all (p_roles) then
    raise exception 'not allowed for this role' using errcode = '42501';
  end if;
end;
$$;

revoke all on function private.require_staff(text[]) from public, anon;

/*
 * Status changes on one of today's bookings. Errors: 42501 wrong role, P0404 not found (or not
 * today), 22023 not allowed from its current status or time, P0409 no table left (undoing a
 * no-show takes a table again, under the same day lock as bookings).
 *   arrive         confirmed → seated                      sala, gerente
 *   no_show        confirmed → no_show (after its time)    gerente
 *   cancel         confirmed → cancelled                   gerente
 *   undo           seated → confirmed; no_show → confirmed sala, gerente
 */
create or replace function private.staff_set_status(p_reservation_id uuid, p_action text, p_now timestamptz)
returns public.reservation_status
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.reservations;
  v_next public.reservation_status;
  v_day date := private.lisbon_day(p_now);
begin
  perform private.require_staff(
    case when p_action in ('no_show', 'cancel') then array['gerente'] else array['sala', 'gerente'] end
  );

  select * into v_row from public.reservations where id = p_reservation_id for update;
  if v_row.id is null or private.lisbon_day(v_row.arrival_at) <> v_day then
    raise exception 'booking not found today' using errcode = 'P0404';
  end if;

  v_next := case
    when p_action = 'arrive' and v_row.status = 'confirmed' then 'seated'
    when p_action = 'no_show' and v_row.status = 'confirmed' and v_row.arrival_at <= p_now then 'no_show'
    when p_action = 'cancel' and v_row.status = 'confirmed' then 'cancelled'
    when p_action = 'undo' and v_row.status in ('seated', 'no_show') then 'confirmed'
  end;
  if v_next is null then
    raise exception 'not allowed from %', v_row.status using errcode = '22023';
  end if;

  -- A no-show gave its table back; taking it again must not overbook (same lock as bookings).
  if p_action = 'undo' and v_row.status = 'no_show' then
    perform pg_advisory_xact_lock(hashtextextended('sushiking:reservations:' || v_day::text, 0));
    if private.tables_left(v_row.arrival_at, v_row.party_size) < 1 then
      raise exception 'no table left' using errcode = 'P0409';
    end if;
  end if;

  update public.reservations set status = v_next where id = p_reservation_id;
  return v_next;
end;
$$;

revoke all on function private.staff_set_status(uuid, text, timestamptz) from public, anon, authenticated;

create or replace function public.staff_mark_arrived(p_reservation_id uuid)
returns public.reservation_status language sql security definer set search_path = ''
as $$ select private.staff_set_status(p_reservation_id, 'arrive', now()) $$;

create or replace function public.staff_mark_no_show(p_reservation_id uuid)
returns public.reservation_status language sql security definer set search_path = ''
as $$ select private.staff_set_status(p_reservation_id, 'no_show', now()) $$;

create or replace function public.staff_cancel(p_reservation_id uuid)
returns public.reservation_status language sql security definer set search_path = ''
as $$ select private.staff_set_status(p_reservation_id, 'cancel', now()) $$;

create or replace function public.staff_undo(p_reservation_id uuid)
returns public.reservation_status language sql security definer set search_path = ''
as $$ select private.staff_set_status(p_reservation_id, 'undo', now()) $$;

/*
 * A booking taken by phone (Figma 137:655): same rules as the website (today, a real slot, a
 * table left, the day lock) but any party size, no consent checkbox and source = phone.
 */
create or replace function private.staff_book_phone(
  p_arrival timestamptz,
  p_party smallint,
  p_name text,
  p_phone text,
  p_notes text,
  p_now timestamptz
)
returns table (reservation_id uuid, code text)
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.require_staff(array['sala', 'gerente']);
  return query
    select b.reservation_id, b.code
    from private.book_table(p_arrival, p_party, p_name, p_phone, 'phone', p_now, false, null, p_notes) b;
end;
$$;

revoke all on function private.staff_book_phone(timestamptz, smallint, text, text, text, timestamptz)
  from public, anon, authenticated;

create or replace function public.staff_create_phone_booking(
  p_arrival timestamptz,
  p_party smallint,
  p_name text,
  p_phone text,
  p_notes text default null
)
returns table (reservation_id uuid, code text)
language sql
security definer
set search_path = ''
as $$ select * from private.staff_book_phone(p_arrival, p_party, p_name, p_phone, p_notes, now()) $$;

-- Only signed-in users can call them; the role check inside decides the rest.
revoke all on function public.staff_mark_arrived(uuid), public.staff_mark_no_show(uuid),
  public.staff_cancel(uuid), public.staff_undo(uuid),
  public.staff_create_phone_booking(timestamptz, smallint, text, text, text)
  from public, anon;
grant execute on function public.staff_mark_arrived(uuid), public.staff_mark_no_show(uuid),
  public.staff_cancel(uuid), public.staff_undo(uuid),
  public.staff_create_phone_booking(timestamptz, smallint, text, text, text)
  to authenticated;
