-- Reservations: structure, access, slots (DST), availability maths, booking rules, retention
-- (ticket #8). The clock is a parameter of private.book_table(), so every check is deterministic.
-- Run with `pnpm db:test` (CI: .github/workflows/db.yml).
begin;
create extension if not exists pgtap with schema extensions;

select plan(56);

-- ── Structure and access ───────────────────────────────────────────────────────────────────
select has_table('public', t, t || ' exists')
from unnest(array['tables', 'service_periods', 'closures', 'restaurant_settings', 'reservations', 'slot_availability']) t;
select ok(
  (select bool_and(relrowsecurity) from pg_class
   where oid in ('public.tables'::regclass, 'public.service_periods'::regclass, 'public.closures'::regclass,
                 'public.restaurant_settings'::regclass, 'public.reservations'::regclass, 'public.slot_availability'::regclass)),
  'RLS on every reservations table');
select table_privs_are('public', 'reservations', 'anon', array[]::text[], 'anon has no privileges on reservations');
select table_privs_are('public', 'tables', 'anon', array[]::text[], 'anon has no privileges on tables');
select table_privs_are('public', 'slot_availability', 'anon', array['SELECT'], 'anon may only read slot_availability');
select table_privs_are('public', 'reservations', 'authenticated', array['SELECT'], 'staff only read reservations directly');
select function_privs_are('public', 'create_reservation',
  array['timestamp with time zone', 'smallint', 'text', 'text', 'boolean', 'text', 'text', 'text'],
  'anon', array['EXECUTE'], 'anon may call create_reservation');
select function_privs_are('private', 'book_table',
  array['timestamp with time zone', 'smallint', 'text', 'text', 'reservation_source', 'timestamp with time zone', 'boolean', 'text', 'text'],
  'anon', array[]::text[], 'anon cannot call book_table (the clock parameter)');
select isnt_empty($$ select 1 from cron.job where jobname = 'anonymise-reservations' $$, 'the 2-day anonymisation is scheduled');
select isnt_empty($$ select 1 from cron.job where jobname = 'refresh-slot-availability' $$, 'availability refresh is scheduled');
select is((select count(*)::int from public.service_periods), 14, 'opening hours seeded for every weekday and service');
select is((select max_party_online from public.restaurant_settings), 4::smallint, 'max 4 people online');

-- ── Fixtures: 3 bookable tables (2, 4, 4 seats) and one walk-in table ──────────────────────
delete from public.slot_availability;
delete from public.reservations;
delete from public.tables;
insert into public.tables (label, seats, is_bookable, position) values
  ('T2', 2, true, 1), ('T4a', 4, true, 2), ('T4b', 4, true, 3), ('W4', 4, false, 4);

-- A winter Monday, 10:00 in Lisbon (UTC+0).
create temp table clock as
select timestamptz '2031-03-10 10:00:00+00' as now_at, date '2031-03-10' as day;
create function pg_temp.slot(hhmm text) returns timestamptz language sql as
  $$ select ((select day from clock) + hhmm::time) at time zone 'Europe/Lisbon' $$;
create function pg_temp.book(hhmm text, party int, name text default 'Teste',
                             source public.reservation_source default 'web', consent boolean default true)
returns text language sql as $$
  select code from private.book_table(pg_temp.slot(hhmm), party::smallint, name, '+351912345678',
    source, (select now_at from clock), consent)
$$;

-- ── Slots ──────────────────────────────────────────────────────────────────────────────────
select is((select count(*)::int from private.day_slots(date '2031-03-10')), 11,
  '30-minute slots: 12:00–14:00 (5) and 19:00–21:30 (6)');
select is((select min(arrival_at) from private.day_slots(date '2031-03-10')), timestamptz '2031-03-10 12:00:00+00',
  'winter: 12:00 Lisbon is 12:00 UTC');
select is((select min(arrival_at) from private.day_slots(date '2031-03-30')), timestamptz '2031-03-30 11:00:00+00',
  'DST day: 12:00 Lisbon is 11:00 UTC');
insert into public.closures (day, reason) values (date '2031-03-11', 'Teste');
select is((select count(*)::int from private.day_slots(date '2031-03-11')), 0, 'a closure day has no slots');

-- ── Availability maths ─────────────────────────────────────────────────────────────────────
select is(private.tables_left(pg_temp.slot('19:00'), 2::smallint), 3::smallint, 'walk-in tables are never offered');
select is(private.tables_left(pg_temp.slot('19:00'), 4::smallint), 2::smallint, 'only tables that fit the party count');

select matches(pg_temp.book('19:00', 4, 'Ana'), '^[A-HJ-NP-Z2-9]{6}$', 'a booking returns a 6-character code');
select is(private.tables_left(pg_temp.slot('19:00'), 4::smallint), 1::smallint, 'a booking takes one table that fits');
select is(private.tables_left(pg_temp.slot('19:00'), 2::smallint), 2::smallint, 'the 2-seat table is still free');
select is(private.tables_left(pg_temp.slot('20:30'), 4::smallint), 1::smallint, 'a booking still holds its table 90 minutes later');
select is(private.tables_left(pg_temp.slot('21:00'), 4::smallint), 2::smallint, 'and frees it after the expected stay (100 min)');

select lives_ok($$ select pg_temp.book('19:30', 3, 'Bruno') $$, 'a party of 3 takes the last 4-seat table');
select throws_ok($$ select pg_temp.book('19:00', 3, 'Carla') $$, 'P0409', null,
  'no table left for 3 at 19:00 (both 4-seat tables taken)');
select lives_ok($$ select pg_temp.book('19:00', 2, 'Duarte') $$, 'a party of 2 still fits the 2-seat table');
select throws_ok($$ select pg_temp.book('19:00', 1, 'Eva') $$, 'P0409', null, 'and then the slot is full');


-- ── slot_availability (public) ─────────────────────────────────────────────────────────────
select private.refresh_slot_availability(date '2031-03-10');
select is((select count(*)::int from public.slot_availability), 44, '11 slots × party sizes 1–4');
select is((select status from public.slot_availability where arrival_at = pg_temp.slot('19:00') and party_size = 2),
  'esgotado'::public.slot_status, 'Esgotado when no table fits');
select is((select status from public.slot_availability where arrival_at = pg_temp.slot('21:30') and party_size = 4),
  'quase_cheio'::public.slot_status, 'Quase cheio with 1–2 tables left');
select is((select status from public.slot_availability where arrival_at = pg_temp.slot('12:00') and party_size = 2),
  'livre'::public.slot_status, 'Livre with 3 or more tables left');
select is(
  (select array_agg(column_name::text order by column_name) from information_schema.columns
   where table_schema = 'public' and table_name = 'slot_availability'),
  array['arrival_at', 'party_size', 'service', 'status', 'tables_left'],
  'slot_availability holds no personal data');

update public.reservations set status = 'cancelled' where guest_name = 'Bruno';
select is(private.tables_left(pg_temp.slot('19:00'), 4::smallint), 1::smallint, 'a cancelled booking frees its table');

-- ── Booking rules ──────────────────────────────────────────────────────────────────────────
select throws_ok(
  $$ select private.book_table(pg_temp.slot('12:00'), 2::smallint, 'X', '+351912345678', 'web',
       timestamptz '2031-03-10 12:30:00+00', true) $$,
  '22023', null, 'a slot in the past is refused');
select throws_ok($$ select pg_temp.book('19:15', 2) $$, '22023', null, 'only real arrival slots');
select throws_ok(
  $$ select private.book_table(timestamptz '2031-03-12 19:00:00+00', 2::smallint, 'X', '+351912345678', 'web',
       (select now_at from clock), true) $$,
  '22023', null, 'same day only');
select throws_ok($$ select pg_temp.book('12:00', 5) $$, '22023', null, 'web parties are at most 4');
select throws_ok($$ select pg_temp.book('12:00', 0) $$, '22023', null, 'party size at least 1');
select throws_ok($$ select pg_temp.book('12:00', 2, 'X', 'web', false) $$, '22023', null, 'web bookings need consent');
select throws_ok(
  $$ select private.book_table(pg_temp.slot('12:00'), 2::smallint, 'X', '912', 'web', (select now_at from clock), true) $$,
  '23514', null, 'the phone must be E.164');

-- Two statements: a row inserted by a function isn't visible to the same query's join.
create temp table booked as
select * from private.book_table(pg_temp.slot('12:30'), 2::smallint, 'Filipa', '+351912345678', 'web',
  (select now_at from clock), true, ' Filipa@Exemplo.PT ');
select is(
  (select r.manage_token_hash = encode(extensions.digest(b.manage_token, 'sha256'), 'hex')
   from booked b join public.reservations r on r.id = b.reservation_id),
  true, 'only the SHA-256 of the manage token is stored');
select is((select email from public.reservations where guest_name = 'Filipa'), 'filipa@exemplo.pt',
  'email trimmed and lower-cased');
select is((select length(manage_token_hash) from public.reservations where guest_name = 'Filipa'), 64,
  'token hash is 64 hex characters');

-- ── Access by role ─────────────────────────────────────────────────────────────────────────
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select throws_ok($$ select * from public.reservations $$, '42501', null, 'anon cannot read reservations');
select isnt_empty($$ select 1 from public.slot_availability $$, 'anon reads slot_availability');
reset role;

set local role authenticated;
select set_config('request.jwt.claims', '{"role":"authenticated","staff_role":"cozinha"}', true);
select is_empty($$ select 1 from public.reservations $$, 'Cozinha cannot see bookings (personal data)');
select set_config('request.jwt.claims', '{"role":"authenticated","staff_role":"sala"}', true);
select isnt_empty($$ select 1 from public.reservations $$, 'Sala sees bookings');
select set_config('request.jwt.claims', '{"role":"authenticated"}', true);
select is_empty($$ select 1 from public.reservations $$, 'a signed-in user without a staff role sees nothing');
select throws_ok(
  $$ insert into public.reservations (code, arrival_at, party_size, source, guest_name, phone_e164)
     values ('ABCDEF', now(), 2, 'staff', 'X', '+351912345678') $$,
  '42501', null, 'nobody inserts bookings directly');
reset role;

-- ── Retention: personal data removed 2 days after the booking date ────────────────────────
insert into public.reservations (code, arrival_at, party_size, source, guest_name, phone_e164, notes)
values ('LDAAAA', now() - interval '3 days', 2, 'phone', 'Antigo', '+351912345678', 'Cadeira de bebé'),
       ('NWAAAA', now() - interval '1 day', 2, 'phone', 'Recente', '+351912345678', null);
select private.anonymise_reservations();
select is(
  (select row(guest_name, phone_e164, notes, anonymised_at is not null)::text from public.reservations where code = 'LDAAAA'),
  row(null::text, null::text, null::text, true)::text, 'a booking 3 days old is anonymised');
select is((select guest_name from public.reservations where code = 'NWAAAA'), 'Recente', 'yesterday''s booking is kept');

select * from finish();
rollback;
