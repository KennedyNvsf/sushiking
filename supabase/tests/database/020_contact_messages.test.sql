-- Contact messages: structure, access, validation, rate limits and retention (ticket #11).
-- Run with `pnpm db:test` (CI: .github/workflows/db.yml).
begin;
create extension if not exists pgtap with schema extensions;

select plan(30);

-- Structure
select has_table('public', 'contact_messages', 'contact_messages exists');
select has_table('public', 'rate_limits', 'rate_limits exists');
select enum_has_labels('public', 'contact_subject', array['grupo', 'evento', 'outro'], 'contact_subject labels');
select ok((select relrowsecurity from pg_class where oid = 'public.contact_messages'::regclass), 'RLS on contact_messages');
select ok((select relrowsecurity from pg_class where oid = 'public.rate_limits'::regclass), 'RLS on rate_limits');
select has_index('public', 'contact_messages', 'contact_messages_created_at_idx', 'index for newest-first and the purge');
select isnt_empty($$ select 1 from cron.job where jobname = 'purge-contact-messages' $$, 'the 30-day purge is scheduled');

-- Privileges
select table_privs_are('public', 'contact_messages', 'anon', array[]::text[], 'anon has no table privileges on contact_messages');
select table_privs_are('public', 'contact_messages', 'authenticated', array['SELECT'], 'authenticated may only SELECT (plus UPDATE of archived_at)');
select column_privs_are('public', 'contact_messages', 'archived_at', 'authenticated', array['SELECT', 'UPDATE'], 'only archived_at is updatable');
select table_privs_are('public', 'rate_limits', 'anon', array[]::text[], 'anon cannot touch rate_limits');
select table_privs_are('public', 'rate_limits', 'authenticated', array[]::text[], 'authenticated cannot touch rate_limits');
select function_privs_are('public', 'submit_contact_message',
  array['contact_subject', 'text', 'text', 'text', 'boolean', 'text', 'date', 'smallint', 'text'],
  'anon', array['EXECUTE'], 'anon may call submit_contact_message');
select function_privs_are('private', 'purge_contact_messages', array[]::text[],
  'anon', array[]::text[], 'anon cannot call the purge');

-- A guest submits through the function
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

select isnt(
  public.submit_contact_message('grupo', ' Ana Silva ', '+351912345678',
    'Somos 8, é um aniversário.', true, 'test-client-key-0001', current_date + 3, 8::smallint, 'Ana@Exemplo.pt'),
  null, 'a valid message is accepted');
select throws_ok(
  $$ select public.submit_contact_message('grupo', 'Ana', '+351912345678', 'Olá', false, 'test-client-key-0002') $$,
  '22023', null, 'consent is required');
select throws_ok(
  $$ select public.submit_contact_message('grupo', 'Ana', '912', 'Olá', true, 'test-client-key-0002') $$,
  '23514', null, 'the phone must be E.164');
select throws_ok(
  $$ select public.submit_contact_message('evento', 'Ana', '+351912345678', repeat('a', 501), true, 'test-client-key-0002') $$,
  '23514', null, 'messages are at most 500 characters');
select throws_ok(
  $$ select public.submit_contact_message('evento', 'Ana', '+351912345678', 'Olá', true, 'test-client-key-0002',
       current_date - 1) $$,
  '22023', null, 'the event date cannot be in the past');
select throws_ok(
  $$ select public.submit_contact_message('outro', 'Ana', '+351912345678', 'Olá', true, 'short') $$,
  '22023', null, 'a client key is required');

-- Rate limit: 3 per client per 10 minutes
select lives_ok(
  $$ select public.submit_contact_message('outro', 'B', '+351912345678', 'um', true, 'test-client-key-0003') $$,
  'first message from a client');
select lives_ok(
  $$ select public.submit_contact_message('outro', 'B', '+351912345678', 'dois', true, 'test-client-key-0003') $$,
  'second message from a client');
select lives_ok(
  $$ select public.submit_contact_message('outro', 'B', '+351912345678', 'três', true, 'test-client-key-0003') $$,
  'third message from a client');
select throws_ok(
  $$ select public.submit_contact_message('outro', 'B', '+351912345678', 'quatro', true, 'test-client-key-0003') $$,
  'P0429', null, 'the fourth message from one client in 10 minutes is refused');

-- Guests cannot read or write the tables directly
select throws_ok($$ select * from public.contact_messages $$, '42501', null, 'anon cannot read messages');
select throws_ok(
  $$ insert into public.contact_messages (subject, name, phone, message, consent_at)
     values ('outro', 'X', '+351912345678', 'x', now()) $$,
  '42501', null, 'anon cannot insert directly');

-- Wrong staff role: Cozinha sees nothing
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"role":"authenticated","staff_role":"cozinha"}', true);
select is_empty($$ select id from public.contact_messages $$, 'cozinha cannot read messages');

-- Gerente reads and archives
select set_config('request.jwt.claims', '{"role":"authenticated","staff_role":"gerente"}', true);
select is(
  (select email from public.contact_messages where name = 'Ana Silva'),
  'ana@exemplo.pt', 'gerente reads messages (name trimmed, email lower-cased)');
update public.contact_messages set archived_at = now() where name = 'Ana Silva';
select isnt((select archived_at from public.contact_messages where name = 'Ana Silva'), null, 'gerente archives a message');

-- Retention: the purge deletes messages older than 30 days
reset role;
update public.contact_messages set created_at = now() - interval '31 days' where name = 'Ana Silva';
select private.purge_contact_messages();
select is((select count(*)::int from public.contact_messages where name = 'Ana Silva'), 0, 'messages older than 30 days are purged');

select * from finish();
rollback;
