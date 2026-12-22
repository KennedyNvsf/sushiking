-- Staff profiles and the staff_role claim (ticket #50): the hook's output per role, who may
-- call it, profile access, and the end-to-end effect on RLS (Gerente reads contact messages,
-- Sala doesn't). Run with `pnpm db:test` (CI: .github/workflows/db.yml).
begin;
create extension if not exists pgtap with schema extensions;

select plan(16);

select has_table('public', 'staff_profiles', 'staff_profiles exists');
select enum_has_labels('public', 'staff_role', array['sala', 'gerente'], 'roles this phase: sala, gerente');
select ok((select relrowsecurity from pg_class where oid = 'public.staff_profiles'::regclass), 'RLS on staff_profiles');
select function_privs_are('public', 'custom_access_token_hook', array['jsonb'], 'anon', array[]::text[],
  'anon cannot call the hook');
select function_privs_are('public', 'custom_access_token_hook', array['jsonb'], 'authenticated', array[]::text[],
  'authenticated cannot call the hook');
select function_privs_are('public', 'custom_access_token_hook', array['jsonb'], 'supabase_auth_admin', array['EXECUTE'],
  'Supabase Auth calls the hook');

-- Fixtures: three Auth users, two with profiles.
insert into auth.users (id, email, aud, role) values
  ('00000000-0000-4000-8000-0000000000a1', 'gerente@pgtap.test', 'authenticated', 'authenticated'),
  ('00000000-0000-4000-8000-0000000000a2', 'sala@pgtap.test', 'authenticated', 'authenticated'),
  ('00000000-0000-4000-8000-0000000000a3', 'nobody@pgtap.test', 'authenticated', 'authenticated');
insert into public.staff_profiles (user_id, role, display_name) values
  ('00000000-0000-4000-8000-0000000000a1', 'gerente', 'Gerente'),
  ('00000000-0000-4000-8000-0000000000a2', 'sala', 'Sala');

-- ── The hook ───────────────────────────────────────────────────────────────────────────────
-- Called as the owner: the test runner may not switch to supabase_auth_admin. That role's right
-- to call the hook is checked above, and its read policy on the profiles here.
select isnt_empty(
  $$ select 1 from pg_policies where schemaname = 'public' and tablename = 'staff_profiles'
       and 'supabase_auth_admin' = any (roles) and cmd = 'SELECT' $$,
  'Supabase Auth may read profiles for the hook');
select is((public.custom_access_token_hook('{"user_id":"00000000-0000-4000-8000-0000000000a1","claims":{"sub":"00000000-0000-4000-8000-0000000000a1","role":"authenticated"}}'::jsonb) -> 'claims') ->> 'staff_role', 'gerente', 'a Gerente gets staff_role gerente');
select is((public.custom_access_token_hook('{"user_id":"00000000-0000-4000-8000-0000000000a2","claims":{"sub":"00000000-0000-4000-8000-0000000000a2","role":"authenticated"}}'::jsonb) -> 'claims') ->> 'staff_role', 'sala', 'Sala gets staff_role sala');
select ok(not ((public.custom_access_token_hook('{"user_id":"00000000-0000-4000-8000-0000000000a3","claims":{"sub":"00000000-0000-4000-8000-0000000000a3","role":"authenticated"}}'::jsonb) -> 'claims') ? 'staff_role'), 'a user without a profile gets no staff_role');
select ok(not ((public.custom_access_token_hook('{"user_id":"00000000-0000-4000-8000-0000000000a3","claims":{"sub":"00000000-0000-4000-8000-0000000000a3","role":"authenticated","staff_role":"gerente"}}'::jsonb) -> 'claims') ? 'staff_role'),
  'a staff_role the database does not hold is removed');
select is((public.custom_access_token_hook('{"user_id":"00000000-0000-4000-8000-0000000000a1","claims":{"sub":"00000000-0000-4000-8000-0000000000a1","role":"authenticated"}}'::jsonb) -> 'claims') ->> 'role', 'authenticated', 'the other claims are kept');

-- ── Profiles: each staff member reads only their own ──────────────────────────────────────
set local role authenticated;
select set_config('request.jwt.claims', '{"role":"authenticated","sub":"00000000-0000-4000-8000-0000000000a2","staff_role":"sala"}', true);
select is((select count(*)::int from public.staff_profiles), 1, 'Sala sees only their own profile');
select throws_ok($$ update public.staff_profiles set role = 'gerente' $$, '42501', null,
  'nobody can change a role through the API');
reset role;

-- ── End to end: the hook's claims drive RLS ───────────────────────────────────────────────
-- Tokens as the hook would issue them (computed as the owner; authenticated can't call the hook).
create temp table tokens as
select 'gerente' as who, (public.custom_access_token_hook('{"user_id":"00000000-0000-4000-8000-0000000000a1","claims":{"sub":"00000000-0000-4000-8000-0000000000a1","role":"authenticated"}}'::jsonb) -> 'claims')::text as claims
union all
select 'sala', (public.custom_access_token_hook('{"user_id":"00000000-0000-4000-8000-0000000000a2","claims":{"sub":"00000000-0000-4000-8000-0000000000a2","role":"authenticated"}}'::jsonb) -> 'claims')::text;
grant select on tokens to authenticated;
insert into public.contact_messages (subject, name, phone, message, consent_at)
values ('grupo', 'Teste', '+351912345678', 'Somos 8.', now());

set local role authenticated;
select set_config('request.jwt.claims', (select claims from tokens where who = 'gerente'), true);
select isnt_empty($$ select 1 from public.contact_messages $$, 'a Gerente token reads contact messages');
select set_config('request.jwt.claims', (select claims from tokens where who = 'sala'), true);
select is_empty($$ select 1 from public.contact_messages $$, 'a Sala token does not');
reset role;

select * from finish();
rollback;
