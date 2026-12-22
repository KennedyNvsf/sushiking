-- Staff profiles and the staff_role claim (ticket #50, ADR-004, brief §3 and §8).
-- Shared logins for this phase: gerente and sala (cozinha comes with the QR scope). Each Auth
-- user that is staff has a profile; the custom access token hook copies its role into the JWT as
-- `staff_role`, which private.staff_role() and every staff RLS policy already read.

create type public.staff_role as enum ('sala', 'gerente');

comment on type public.staff_role is 'sala: bookings. gerente: bookings and contact messages. (cozinha: QR scope, later.)';

create table public.staff_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role public.staff_role not null,
  -- Shown in the staff app header ("Sala", "Gerente").
  display_name text not null
    constraint staff_profiles_display_name_length check (length(btrim(display_name)) between 1 and 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.staff_profiles is
  'One row per staff login. The role reaches the JWT as staff_role through custom_access_token_hook.';

create trigger staff_profiles_set_updated_at
  before update on public.staff_profiles
  for each row execute function public.set_updated_at();

alter table public.staff_profiles enable row level security;
revoke all on public.staff_profiles from anon, authenticated;

-- A signed-in staff member reads their own profile (the app shows the name and role).
create policy "Staff read their own profile"
  on public.staff_profiles for select to authenticated
  using ((select auth.uid()) = user_id);
grant select on public.staff_profiles to authenticated;

/*
 * Supabase Auth calls this before issuing every access token (config: auth.hook
 * .custom_access_token). It sets claims.staff_role from the user's profile, or removes it when
 * there is none, so a token can never carry a role the database doesn't hold. Runs as
 * supabase_auth_admin; nobody else may call it.
 */
create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_role public.staff_role;
  v_claims jsonb := coalesce(event -> 'claims', '{}'::jsonb);
begin
  select p.role into v_role
  from public.staff_profiles p
  where p.user_id = (event ->> 'user_id')::uuid;

  if v_role is null then
    v_claims := v_claims - 'staff_role';
  else
    v_claims := jsonb_set(v_claims, '{staff_role}', to_jsonb(v_role::text));
  end if;

  return jsonb_set(event, '{claims}', v_claims);
end;
$$;

revoke all on function public.custom_access_token_hook(jsonb) from public, anon, authenticated;
grant execute on function public.custom_access_token_hook(jsonb) to supabase_auth_admin;

-- The hook reads profiles as supabase_auth_admin, which RLS would otherwise block.
grant usage on schema public to supabase_auth_admin;
grant select on public.staff_profiles to supabase_auth_admin;
create policy "Auth reads profiles for the token hook"
  on public.staff_profiles for select to supabase_auth_admin
  using (true);
