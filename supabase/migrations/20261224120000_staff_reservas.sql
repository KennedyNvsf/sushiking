-- Staff Reservas (ticket #17): the two database pieces the screen needs.
--
-- 1. Live list: today's bookings reach Sala and Gerente over Realtime. Realtime applies the
--    reservations RLS policy to each subscriber, so only those roles receive rows; the public
--    site never subscribes to this table (it reads slot_availability only).
-- 2. Phone bookings take any party size, but public availability only covers parties up to the
--    online limit. staff_slots(party) computes today's slots for any size with the same rules
--    (private.day_slots, tables_left, slot_status) as the public table.

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'reservations'
     ) then
    alter publication supabase_realtime add table public.reservations;
  end if;
end;
$$;

create or replace function private.staff_slots_for(p_party smallint, p_now timestamptz)
returns table (arrival_at timestamptz, service public.service, tables_left smallint, status public.slot_status)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform private.require_staff(array['sala', 'gerente']);
  if p_party is null or p_party < 1 or p_party > 40 then
    raise exception 'party size out of range' using errcode = '22023';
  end if;
  return query
    select ds.arrival_at, ds.service, l.tables_left, private.slot_status(l.tables_left)
    from private.day_slots(private.lisbon_day(p_now)) ds
    cross join lateral (select private.tables_left(ds.arrival_at, p_party) as tables_left) l
    order by ds.arrival_at;
end;
$$;

revoke all on function private.staff_slots_for(smallint, timestamptz) from public, anon, authenticated;

create or replace function public.staff_slots(p_party smallint)
returns table (arrival_at timestamptz, service public.service, tables_left smallint, status public.slot_status)
language sql
stable
security definer
set search_path = ''
as $$ select * from private.staff_slots_for(p_party, now()) $$;

revoke all on function public.staff_slots(smallint) from public, anon;
grant execute on function public.staff_slots(smallint) to authenticated;
