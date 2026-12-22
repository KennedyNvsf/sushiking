-- Staff Reservas (ticket #17): bookings go out over Realtime, and staff_slots gives today's slots
-- for any party size (phone bookings) to Sala and Gerente only.
-- Run with `pnpm db:test` (CI: .github/workflows/db.yml).
begin;
create extension if not exists pgtap with schema extensions;

select plan(9);

select isnt_empty(
  $$ select 1 from pg_publication_tables
     where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'reservations' $$,
  'reservations are published to Realtime (RLS limits who receives them)');
select function_privs_are('public', 'staff_slots', array['smallint'], 'anon', array[]::text[],
  'anon cannot read staff slots');
select function_privs_are('public', 'staff_slots', array['smallint'], 'authenticated', array['EXECUTE'],
  'signed-in users may call (the role check inside decides)');

-- Fixtures: a 2-seat and an 8-seat table, a winter Monday.
delete from public.reservations;
delete from public.tables;
insert into public.tables (label, seats, is_bookable, position) values ('T2', 2, true, 1), ('T8', 8, true, 2);
create function pg_temp.at(hhmm text) returns timestamptz language sql as
  $$ select (date '2031-03-10' + hhmm::time) at time zone 'Europe/Lisbon' $$;
create function pg_temp.as_role(r text) returns void language sql as $$
  select set_config('request.jwt.claims',
    case when r is null then '{"role":"authenticated"}' else json_build_object('role', 'authenticated', 'staff_role', r)::text end,
    true)
$$;

select pg_temp.as_role('sala');
select isnt_empty(
  format('select 1 from private.staff_slots_for(6::smallint, %L)', pg_temp.at('10:00')),
  'Sala gets today''s slots for a party of 6');
select is(
  (select tables_left from private.staff_slots_for(6::smallint, pg_temp.at('10:00')) where arrival_at = pg_temp.at('19:00')),
  1::smallint, 'a party of 6 fits only the 8-seat table');
select is(
  (select tables_left from private.staff_slots_for(10::smallint, pg_temp.at('10:00')) where arrival_at = pg_temp.at('19:00')),
  0::smallint, 'no table seats 10');

select private.book_table(pg_temp.at('19:00'), 6::smallint, 'Grupo', '+351912345678', 'phone', pg_temp.at('10:00'));
select is(
  (select status from private.staff_slots_for(6::smallint, pg_temp.at('10:00')) where arrival_at = pg_temp.at('19:00')),
  'esgotado'::public.slot_status, 'once booked, that slot is Esgotado for 6');

select pg_temp.as_role(null);
select throws_ok(format('select * from private.staff_slots_for(6::smallint, %L)', pg_temp.at('10:00')),
  '42501', null, 'a login without a staff role is refused');
select pg_temp.as_role('gerente');
select throws_ok(format('select * from private.staff_slots_for(0::smallint, %L)', pg_temp.at('10:00')),
  '22023', null, 'party size must be 1 to 40');

select * from finish();
rollback;
