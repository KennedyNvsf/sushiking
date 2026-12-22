-- Staff booking actions (ticket #51): who may do what (brief §3), the allowed transitions,
-- undoing a no-show without overbooking, and phone bookings. The private cores take the clock;
-- the role comes from request.jwt.claims as the token hook sets it.
-- Run with `pnpm db:test` (CI: .github/workflows/db.yml).
begin;
create extension if not exists pgtap with schema extensions;

select plan(22);

-- ── Who may call ───────────────────────────────────────────────────────────────────────────
select function_privs_are('public', 'staff_mark_arrived', array['uuid'], 'anon', array[]::text[], 'anon cannot mark arrivals');
select function_privs_are('public', 'staff_cancel', array['uuid'], 'anon', array[]::text[], 'anon cannot cancel');
select function_privs_are('public', 'staff_create_phone_booking',
  array['timestamp with time zone', 'smallint', 'text', 'text', 'text'], 'anon', array[]::text[],
  'anon cannot take phone bookings');
select function_privs_are('public', 'staff_undo', array['uuid'], 'authenticated', array['EXECUTE'],
  'signed-in users may call (the role check inside decides)');

-- ── Fixtures: three bookable tables (2, 2 and 4 seats), a winter Monday ──────────────────
delete from public.reservations;
delete from public.tables;
insert into public.tables (label, seats, is_bookable, position) values ('T2', 2, true, 1), ('T2b', 2, true, 2), ('T4', 4, true, 3);
create function pg_temp.at(hhmm text) returns timestamptz language sql as
  $$ select (date '2031-03-10' + hhmm::time) at time zone 'Europe/Lisbon' $$;
create function pg_temp.as_role(r text) returns void language sql as $$
  select set_config('request.jwt.claims',
    case when r is null then '{"role":"authenticated"}' else json_build_object('role', 'authenticated', 'staff_role', r)::text end,
    true)
$$;
create temp table b as
select 'ana' as who, reservation_id as id from private.book_table(pg_temp.at('19:00'), 4::smallint, 'Ana', '+351912345678', 'web', pg_temp.at('10:00'), true)
union all
select 'bruno', reservation_id from private.book_table(pg_temp.at('19:00'), 2::smallint, 'Bruno', '+351912345679', 'web', pg_temp.at('10:00'), true)
union all
select 'carla', reservation_id from private.book_table(pg_temp.at('20:00'), 2::smallint, 'Carla', '+351912345670', 'web', pg_temp.at('10:00'), true);
create function pg_temp.id(who text) returns uuid language sql as $$ select id from b where b.who = $1 $$;

-- ── Sala ───────────────────────────────────────────────────────────────────────────────────
select pg_temp.as_role('sala');
select is(private.staff_set_status(pg_temp.id('ana'), 'arrive', pg_temp.at('19:02')),
  'seated'::public.reservation_status, 'Sala marks a guest arrived');
select is(private.staff_set_status(pg_temp.id('ana'), 'undo', pg_temp.at('19:03')),
  'confirmed'::public.reservation_status, 'Sala undoes it');
select throws_ok(format('select private.staff_set_status(%L, %L, %L)', pg_temp.id('bruno'), 'cancel', pg_temp.at('12:00')),
  '42501', null, 'Sala cannot cancel (Gerente only)');
select throws_ok(format('select private.staff_set_status(%L, %L, %L)', pg_temp.id('bruno'), 'no_show', pg_temp.at('19:20')),
  '42501', null, 'Sala cannot mark a no-show by hand (Gerente only)');

-- ── No role, or another day ────────────────────────────────────────────────────────────────
select pg_temp.as_role(null);
select throws_ok(format('select private.staff_set_status(%L, %L, %L)', pg_temp.id('ana'), 'arrive', pg_temp.at('19:02')),
  '42501', null, 'a login without a staff role is refused');
select pg_temp.as_role('gerente');
select throws_ok(format('select private.staff_set_status(%L, %L, %L)', pg_temp.id('ana'), 'arrive', timestamptz '2031-03-11 19:00:00+00'),
  'P0404', null, 'only today''s bookings');
select throws_ok(format('select private.staff_set_status(%L, %L, %L)', gen_random_uuid(), 'arrive', pg_temp.at('19:02')),
  'P0404', null, 'an unknown booking');

-- ── Gerente ────────────────────────────────────────────────────────────────────────────────
select throws_ok(format('select private.staff_set_status(%L, %L, %L)', pg_temp.id('carla'), 'no_show', pg_temp.at('19:55')),
  '22023', null, 'no manual no-show before the booking time');
select is(private.staff_set_status(pg_temp.id('bruno'), 'no_show', pg_temp.at('19:10')),
  'no_show'::public.reservation_status, 'Gerente marks a no-show after the time');
select is(private.tables_left(pg_temp.at('19:00'), 2::smallint), 1::smallint, 'the no-show gave its table back');
select is(private.staff_set_status(pg_temp.id('bruno'), 'undo', pg_temp.at('19:12')),
  'confirmed'::public.reservation_status, 'the guest turned up: the no-show is undone');
select is(private.tables_left(pg_temp.at('19:00'), 2::smallint), 0::smallint, 'and holds a table again');
select throws_ok(format('select private.staff_set_status(%L, %L, %L)', pg_temp.id('bruno'), 'undo', pg_temp.at('19:13')),
  '22023', null, 'undo only from seated or no-show');

-- Undoing a no-show when its table has gone meanwhile is refused (never overbook).
select private.staff_set_status(pg_temp.id('bruno'), 'no_show', pg_temp.at('19:14'));
select private.book_table(pg_temp.at('19:30'), 2::smallint, 'Duarte', '+351912345671', 'phone', pg_temp.at('19:15'));
select throws_ok(format('select private.staff_set_status(%L, %L, %L)', pg_temp.id('bruno'), 'undo', pg_temp.at('19:16')),
  'P0409', null, 'a no-show cannot be undone once its table is taken');

select is(private.staff_set_status(pg_temp.id('carla'), 'cancel', pg_temp.at('12:00')),
  'cancelled'::public.reservation_status, 'Gerente cancels a booking');

-- ── Phone bookings ─────────────────────────────────────────────────────────────────────────
delete from public.reservations;
insert into public.tables (label, seats, is_bookable, position) values ('T8', 8, true, 4);
select pg_temp.as_role('sala');
select matches(
  (select code from private.staff_book_phone(pg_temp.at('21:00'), 6::smallint, 'Grupo Silva', '+351912345672', 'Aniversário', pg_temp.at('10:00'))),
  '^[A-HJ-NP-Z2-9]{6}$', 'a phone booking for 6 (over the online limit) is taken');
select is(
  (select row(source, consent_at is null, notes)::text from public.reservations where guest_name = 'Grupo Silva'),
  row('phone'::public.reservation_source, true, 'Aniversário')::text,
  'stored as a phone booking, without the website consent');
select pg_temp.as_role(null);
select throws_ok(
  format('select private.staff_book_phone(%L, 2::smallint, %L, %L, null, %L)', pg_temp.at('21:00'), 'X', '+351912345673', pg_temp.at('10:00')),
  '42501', null, 'a login without a staff role cannot take phone bookings');

select * from finish();
rollback;
