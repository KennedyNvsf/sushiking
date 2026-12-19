-- Booking race (ticket #8 acceptance): two guests try to take the last table at the same time;
-- exactly one wins. Two real connections (dblink) run in parallel: A books and holds its
-- transaction open; B's booking blocks on the day lock; when A commits, B sees no table left.
-- dblink sessions only see committed rows, so the fixture is committed and removed again
-- (guest name 'pgtap-race', a fixed day in 2032; the day lock never touches real bookings).
begin;
create extension if not exists pgtap with schema extensions;
create extension if not exists dblink with schema extensions;

select plan(4);

-- dblink refuses a non-superuser connection that the server lets in without a password, and
-- loopback is trusted locally; the server's own network address asks for one.
create function pg_temp.conn() returns text language sql as $$
  select format('host=%s port=%s dbname=postgres user=postgres password=postgres',
    coalesce(host(inet_server_addr()), '127.0.0.1'), coalesce(inet_server_port(), 5432))
$$;

-- A committed fixture: exactly one bookable table that evening. Parties of 1 fit any table, so
-- one filler per bookable table takes them all; then one more table is added.
select extensions.dblink_connect('setup', pg_temp.conn());
select extensions.dblink_exec('setup', $$
  delete from public.reservations where guest_name like 'pgtap-race%';
  delete from public.tables where label like 'pgtap-race%';
$$);
select extensions.dblink_exec('setup', $$
  insert into public.reservations (code, arrival_at, party_size, source, guest_name, phone_e164)
  select 'RACE' || substr('ABCDEFGHJKLMNPQRSTUVWXYZ', n, 1) || substr('ABCDEFGHJKLMNPQRSTUVWXYZ', n, 1),
         timestamptz '2032-06-14 19:00:00+01', 1, 'phone', 'pgtap-race filler', '+351912345678'
  from generate_series(1, (select count(*)::int from public.tables where is_bookable) ) n;
  insert into public.tables (label, seats, is_bookable, position) values ('pgtap-race', 4, true, 999);
$$);

-- Sanity: one table left at 19:00 on 14 June 2032 (19:00 Lisbon = 18:00 UTC in summer).
select is(private.tables_left(timestamptz '2032-06-14 19:00:00+01', 2::smallint), 1::smallint,
  'fixture: exactly one table left');

-- A: book and keep the transaction (and the day lock) open.
select extensions.dblink_connect('a', pg_temp.conn());
select extensions.dblink_exec('a', 'begin');
select extensions.dblink_exec('a', $q$
  do $$ begin
    perform private.book_table(timestamptz '2032-06-14 19:00:00+01', 2::smallint, 'pgtap-race A',
      '+351912345678', 'web', timestamptz '2032-06-14 10:00:00+01', true);
  end $$
$q$);

-- B: the same booking, sent asynchronously; it waits on A's day lock.
select extensions.dblink_connect('b', pg_temp.conn());
select extensions.dblink_send_query('b', $$
  select private.book_table(timestamptz '2032-06-14 19:00:00+01', 2::smallint, 'pgtap-race B',
    '+351912345678', 'web', timestamptz '2032-06-14 10:00:00+01', true)
$$);
select pg_sleep(0.5);
select is(extensions.dblink_is_busy('b'), 1, 'B is blocked while A holds the day lock');

select extensions.dblink_exec('a', 'commit');

-- B finishes now: it must fail with "no table left".
select * from extensions.dblink_get_result('b', false) as r(result text);
select matches(extensions.dblink_error_message('b'), 'no table left', 'B is refused: no table left');

select is(
  (select n from extensions.dblink('setup',
     $$ select count(*)::int from public.reservations where guest_name in ('pgtap-race A', 'pgtap-race B') $$)
     as t(n int)),
  1, 'exactly one of the two bookings exists');

-- Clean up the committed fixture.
select extensions.dblink_exec('setup', $$
  delete from public.reservations where guest_name like 'pgtap-race%';
  delete from public.tables where label like 'pgtap-race%';
$$);
select extensions.dblink_disconnect('a');
select extensions.dblink_disconnect('b');
select extensions.dblink_disconnect('setup');

select * from finish();
rollback;
