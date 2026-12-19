-- Booking actions (ticket #9): rate limits, the manage link (read, cancel), no-shows and the
-- change-only availability refresh. Run with `pnpm db:test` (CI: .github/workflows/db.yml).
begin;
create extension if not exists pgtap with schema extensions;

select plan(24);

select function_privs_are('public', 'cancel_reservation', array['text'], 'anon', array['EXECUTE'],
  'anon may cancel with a link');
select function_privs_are('public', 'reservation_by_token', array['text'], 'anon', array['EXECUTE'],
  'anon may read a booking by its link');
select function_privs_are('private', 'mark_no_shows', array['timestamp with time zone'], 'anon', array[]::text[],
  'anon cannot run the no-show job');
select isnt_empty($$ select 1 from cron.job where jobname = 'mark-no-shows' and schedule = '* * * * *' $$,
  'no-shows are checked every minute');

-- Fixtures: three bookable tables, a winter Monday, 10:00 in Lisbon.
delete from public.reservations;
delete from public.tables;
insert into public.tables (label, seats, is_bookable, position) values
  ('T2', 2, true, 1), ('T4a', 4, true, 2), ('T4b', 4, true, 3);
create function pg_temp.at(hhmm text) returns timestamptz language sql as
  $$ select (date '2031-03-10' + hhmm::time) at time zone 'Europe/Lisbon' $$;
create temp table booked as
select * from private.book_table(pg_temp.at('19:00'), 2::smallint, 'Ana Silva', '+351912345678', 'web',
  pg_temp.at('10:00'), true);

-- ── Manage link ────────────────────────────────────────────────────────────────────────────
select is(
  (select row(code, party_size, status, first_name)::text
   from public.reservation_by_token((select manage_token from booked))),
  (select row(code, 2::smallint, 'confirmed'::public.reservation_status, 'Ana')::text from booked),
  'the link shows the booking with the first name only');
select is_empty($$ select 1 from public.reservation_by_token(repeat('a', 64)) $$, 'an unknown link shows nothing');
select is_empty($$ select 1 from public.reservation_by_token('not-a-token') $$, 'a malformed link shows nothing');
select throws_ok($$ select private.cancel_by_token(repeat('b', 64), pg_temp.at('10:00')) $$, 'P0404', null,
  'cancelling with an unknown link fails');
select throws_ok(
  format('select private.cancel_by_token(%L, %L)', (select manage_token from booked), pg_temp.at('19:05')),
  '22023', null, 'a booking that has started cannot be cancelled');
select is(
  private.cancel_by_token((select manage_token from booked), pg_temp.at('12:00')),
  (select code from booked), 'the guest cancels before the arrival');
select is((select status from public.reservations where id = (select reservation_id from booked)),
  'cancelled'::public.reservation_status, 'the booking is cancelled');
select throws_ok(
  format('select private.cancel_by_token(%L, %L)', (select manage_token from booked), pg_temp.at('12:01')),
  '22023', null, 'cancelling twice fails');

-- ── No-show ────────────────────────────────────────────────────────────────────────────────
create temp table late as
select * from private.book_table(pg_temp.at('20:00'), 4::smallint, 'Bruno', '+351912345679', 'web',
  pg_temp.at('10:00'), true);
select is(private.tables_left(pg_temp.at('20:00'), 4::smallint), 1::smallint, 'the booking holds a table');
select is(private.mark_no_shows(pg_temp.at('20:14')), 0, 'not a no-show at +14 minutes');
select is(private.mark_no_shows(pg_temp.at('20:15')), 1, 'a no-show at +15 minutes');
select is((select status from public.reservations where id = (select reservation_id from late)),
  'no_show'::public.reservation_status, 'marked no_show');
select is(private.tables_left(pg_temp.at('20:00'), 4::smallint), 2::smallint, 'the no-show frees its table at once');

-- ── Change-only refresh ────────────────────────────────────────────────────────────────────
select private.refresh_slot_availability(date '2031-03-10');
create temp table before_xmin as select arrival_at, party_size, xmin::text as x from public.slot_availability;
select private.refresh_slot_availability(date '2031-03-10');
select is(
  (select count(*)::int from public.slot_availability sa join before_xmin b using (arrival_at, party_size)
   where sa.xmin::text <> b.x),
  0, 'a refresh with nothing new rewrites no rows (quiet Realtime)');
select is((select count(*)::int from public.slot_availability), 44, 'still one row per slot and party size');
select private.refresh_slot_availability(date '2031-03-11');
select is((select count(*)::int from public.slot_availability where private.lisbon_day(arrival_at) = '2031-03-10'), 0,
  'the previous day is dropped');

-- ── Rate limits (the public entry point) ──────────────────────────────────────────────────
-- A failed call rolls back its own count (one transaction), so the limits bite on successful
-- bookings, which is the abuse that matters. Here the counters are pre-filled for the current
-- window and the next call must be refused before any booking logic runs.
create function pg_temp.window_start(secs int) returns timestamptz language sql as
  $f$ select to_timestamp(floor(extract(epoch from now()) / secs) * secs) $f$;
select throws_ok(
  $$ select public.create_reservation(now(), 2::smallint, 'X', '+351911111111', true, 'short') $$,
  '22023', null, 'a client key is required');
insert into public.rate_limits (key, window_start, count)
values ('booking:rate-test-client-0001', pg_temp.window_start(600), 5);
select throws_ok(
  $$ select public.create_reservation(now(), 2::smallint, 'X', '+351911111111', true, 'rate-test-client-0001') $$,
  'P0429', null, 'a sixth booking from one client in 10 minutes is refused');
insert into public.rate_limits (key, window_start, count)
values ('booking-phone:' || encode(extensions.digest('+351922222222', 'sha256'), 'hex'), pg_temp.window_start(86400), 3);
select throws_ok(
  $$ select public.create_reservation(now(), 2::smallint, 'X', '+351922222222', true, 'rate-test-client-0002') $$,
  'P0429', null, 'a fourth booking for one phone in a day is refused');
select throws_ok(
  $$ select public.create_reservation(now() - interval '1 day', 2::smallint, 'X', '+351933333333', true,
       'rate-test-client-0003') $$,
  '22023', null, 'a fresh client and phone pass the limits (then the date is checked)');

select * from finish();
rollback;
