-- Menu: categories and items (ticket #6, brief §9).
-- The public website and the QR app read the menu; nobody writes it through the API yet.
-- Staff marking a dish unavailable (Cozinha, Gerente) arrives with staff roles (#16) as its own policy.

create type public.menu_item_type as enum ('incluido', 'extra', 'bebida');

comment on type public.menu_item_type is
  'incluido: part of the rodízio price. extra: charged on top. bebida: drink, charged at the till and never sent to the kitchen.';

-- Shared trigger: keeps updated_at current on every table that has it.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create table public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    constraint menu_categories_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null
    constraint menu_categories_name_not_blank check (length(btrim(name)) > 0),
  -- Optional intro line shown under the category title (Figma 112:981: Sobremesas, Bebidas).
  description text,
  position smallint not null
    constraint menu_categories_position_positive check (position > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.menu_categories is 'Menu categories, in display order (position). Public read.';

create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.menu_categories (id) on delete restrict,
  name text not null
    constraint menu_items_name_not_blank check (length(btrim(name)) > 0),
  description text,
  type public.menu_item_type not null,
  -- Integer cents (EUR). Included dishes have no price; extras and drinks must have one.
  price_cents integer,
  -- Storage path or public/ path of the dish photo; null until a photo exists.
  photo_path text,
  is_available boolean not null default true,
  position smallint not null
    constraint menu_items_position_positive check (position > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint menu_items_price_matches_type check (
    (type = 'incluido' and price_cents is null)
    or (type in ('extra', 'bebida') and price_cents is not null and price_cents >= 0)
  )
);

comment on table public.menu_items is 'Dishes and drinks per category, in display order (position). Public read.';
comment on column public.menu_items.price_cents is 'EUR cents. Null for incluido; required (>= 0) for extra and bebida.';

-- Covers the foreign key and the per-category ordering the website and QR app use.
create index menu_items_category_position_idx on public.menu_items (category_id, position);

create trigger menu_categories_set_updated_at
  before update on public.menu_categories
  for each row execute function public.set_updated_at();

create trigger menu_items_set_updated_at
  before update on public.menu_items
  for each row execute function public.set_updated_at();

-- Row-level security: everyone may read the menu; no API role may write it.
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;

create policy "Menu categories are public"
  on public.menu_categories for select
  to anon, authenticated
  using (true);

create policy "Menu items are public"
  on public.menu_items for select
  to anon, authenticated
  using (true);

-- Defence in depth: Supabase grants all privileges on new public tables to the API roles by
-- default. Keep read access only.
revoke all on public.menu_categories, public.menu_items from anon, authenticated;
grant select on public.menu_categories, public.menu_items to anon, authenticated;
