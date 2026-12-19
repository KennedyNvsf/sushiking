-- Contact messages ("Grupos e eventos", ticket #11, brief §4, §8, §9; ADR-008).
-- Guests never touch the tables: the /contactos Server Action calls submit_contact_message(),
-- which validates, rate-limits and inserts in one transaction. Only Gerente reads and archives
-- (RLS on the staff_role JWT claim; the access token hook that sets it arrives with #16).
-- Messages are deleted 30 days after they arrive (pg_cron).

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

-- The staff role from the JWT (brief §3: "RLS on a staff_role claim"). Null for guests.
create or replace function private.staff_role()
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select nullif(auth.jwt() ->> 'staff_role', '')
$$;

comment on function private.staff_role() is
  'staff_role claim of the current JWT (cozinha | sala | gerente), set by the custom access token hook (#16). Null for anonymous users.';

create type public.contact_subject as enum ('grupo', 'evento', 'outro');

comment on type public.contact_subject is 'grupo: a table for more than 4. evento: a celebration or company dinner. outro: anything else.';

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  subject public.contact_subject not null,
  name text not null
    constraint contact_messages_name_length check (length(btrim(name)) between 1 and 80),
  -- E.164 (+351912345678): normalised by the Server Action.
  phone text not null
    constraint contact_messages_phone_format check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  event_date date,
  party_size smallint
    constraint contact_messages_party_size_range check (party_size between 1 and 200),
  email text
    constraint contact_messages_email_format check (
      email is null or (length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')
    ),
  message text not null
    constraint contact_messages_message_length check (length(btrim(message)) between 1 and 500),
  consent_at timestamptz not null,
  created_at timestamptz not null default now(),
  archived_at timestamptz
);

comment on table public.contact_messages is
  'Grupos e eventos messages from /contactos. Personal data: read only by Gerente; deleted after 30 days (ADR-008).';

-- Gerente's Mensagens view lists the newest first; the purge scans by age.
create index contact_messages_created_at_idx on public.contact_messages (created_at desc);

-- Fixed-window counters for public writes (brief §6). Never readable through the API.
create table public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  count integer not null default 0,
  primary key (key, window_start)
);

comment on table public.rate_limits is
  'Fixed-window request counters (contact form; later bookings and rounds). Keys hold no raw IPs: the app sends a hash.';

create index rate_limits_window_start_idx on public.rate_limits (window_start);

alter table public.contact_messages enable row level security;
alter table public.rate_limits enable row level security;

create policy "Gerente reads contact messages"
  on public.contact_messages for select
  to authenticated
  using ((select private.staff_role()) = 'gerente');

create policy "Gerente archives contact messages"
  on public.contact_messages for update
  to authenticated
  using ((select private.staff_role()) = 'gerente')
  with check ((select private.staff_role()) = 'gerente');

-- Defence in depth: no default privileges for the API roles. Gerente may read and set
-- archived_at only; nobody may insert or delete through the API (inserts go through the function).
revoke all on public.contact_messages, public.rate_limits from anon, authenticated;
grant select on public.contact_messages to authenticated;
grant update (archived_at) on public.contact_messages to authenticated;

-- Counts one hit on a fixed window and says whether the caller is still under the limit.
create or replace function private.hit_rate_limit(p_key text, p_window interval, p_max integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_window timestamptz := to_timestamp(
    floor(extract(epoch from now()) / extract(epoch from p_window)) * extract(epoch from p_window)
  );
  v_count integer;
begin
  insert into public.rate_limits as r (key, window_start, count)
  values (p_key, v_window, 1)
  on conflict (key, window_start) do update set count = r.count + 1
  returning r.count into v_count;
  return v_count <= p_max;
end;
$$;

revoke all on function private.hit_rate_limit(text, interval, integer) from public, anon, authenticated;

/*
 * The only way to create a contact message. Called by the /contactos Server Action with the
 * anon key; p_client_key is a hash of the visitor's IP (never the raw IP). Limits: 3 per client
 * per 10 minutes, and 30 per hour in total so rotating keys cannot flood the inbox.
 * Errors use SQLSTATE codes the app maps to Portuguese messages:
 *   P0429 rate limited · 22023 invalid input (with a check-constraint violation as fallback).
 */
create or replace function public.submit_contact_message(
  p_subject public.contact_subject,
  p_name text,
  p_phone text,
  p_message text,
  p_consent boolean,
  p_client_key text,
  p_event_date date default null,
  p_party_size smallint default null,
  p_email text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if p_consent is not true then
    raise exception 'consent is required' using errcode = '22023';
  end if;
  if p_client_key is null or length(p_client_key) not between 16 and 128 then
    raise exception 'invalid client key' using errcode = '22023';
  end if;
  if p_event_date is not null
     and p_event_date < (now() at time zone 'Europe/Lisbon')::date then
    raise exception 'event date is in the past' using errcode = '22023';
  end if;

  if not private.hit_rate_limit('contact:' || p_client_key, interval '10 minutes', 3)
     or not private.hit_rate_limit('contact:all', interval '1 hour', 30) then
    raise exception 'too many messages' using errcode = 'P0429';
  end if;

  insert into public.contact_messages
    (subject, name, phone, event_date, party_size, email, message, consent_at)
  values
    (p_subject, btrim(p_name), p_phone, p_event_date, p_party_size,
     nullif(btrim(lower(p_email)), ''), btrim(p_message), now())
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.submit_contact_message(
  public.contact_subject, text, text, text, boolean, text, date, smallint, text
) from public;
grant execute on function public.submit_contact_message(
  public.contact_subject, text, text, text, boolean, text, date, smallint, text
) to anon, authenticated;

-- Retention (ADR-008): messages after 30 days, spent rate-limit windows after a day.
create extension if not exists pg_cron;

create or replace function private.purge_contact_messages()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.contact_messages where created_at < now() - interval '30 days';
  delete from public.rate_limits where window_start < now() - interval '1 day';
$$;

revoke all on function private.purge_contact_messages() from public, anon, authenticated;

select cron.schedule(
  'purge-contact-messages',
  '15 3 * * *', -- daily, 03:15 UTC
  $$ select private.purge_contact_messages() $$
);
