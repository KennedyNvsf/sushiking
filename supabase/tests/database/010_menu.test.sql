-- Menu schema, constraints and access (ticket #6). Run with `pnpm db:test`.
begin;
create extension if not exists pgtap with schema extensions;

select plan(24);

-- Structure
select has_table('public', 'menu_categories', 'menu_categories exists');
select has_table('public', 'menu_items', 'menu_items exists');
select enum_has_labels('public', 'menu_item_type', array['incluido', 'extra', 'bebida'], 'menu_item_type labels');
select fk_ok('public', 'menu_items', 'category_id', 'public', 'menu_categories', 'id', 'items belong to a category');
select has_index('public', 'menu_items', 'menu_items_category_position_idx', 'index covers the category foreign key');
select ok((select relrowsecurity from pg_class where oid = 'public.menu_categories'::regclass), 'RLS on menu_categories');
select ok((select relrowsecurity from pg_class where oid = 'public.menu_items'::regclass), 'RLS on menu_items');

-- Privileges: the API roles can only read
select table_privs_are('public', 'menu_items', 'anon', array['SELECT'], 'anon may only SELECT menu_items');
select table_privs_are('public', 'menu_items', 'authenticated', array['SELECT'], 'authenticated may only SELECT menu_items');
select table_privs_are('public', 'menu_categories', 'anon', array['SELECT'], 'anon may only SELECT menu_categories');

-- Fixtures (as the table owner)
insert into public.menu_categories (id, slug, name, position)
values ('00000000-0000-4000-8000-000000000001', 'teste-menu', 'Teste', 99);
insert into public.menu_items (id, category_id, name, type, price_cents, position)
values ('00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-000000000001', 'Prato teste', 'extra', 350, 1);

-- Constraints
select throws_ok(
  $$ insert into public.menu_items (category_id, name, type, price_cents, position)
     values ('00000000-0000-4000-8000-000000000001', 'Incluído com preço', 'incluido', 100, 2) $$,
  '23514', null, 'an incluido dish cannot have a price');
select throws_ok(
  $$ insert into public.menu_items (category_id, name, type, price_cents, position)
     values ('00000000-0000-4000-8000-000000000001', 'Extra sem preço', 'extra', null, 2) $$,
  '23514', null, 'an extra must have a price');
select throws_ok(
  $$ insert into public.menu_items (category_id, name, type, price_cents, position)
     values ('00000000-0000-4000-8000-000000000001', 'Bebida negativa', 'bebida', -1, 2) $$,
  '23514', null, 'prices cannot be negative');
select throws_ok(
  $$ insert into public.menu_categories (slug, name, position) values ('Teste Menu', 'Mau slug', 98) $$,
  '23514', null, 'slugs are lowercase and hyphenated');
select throws_ok(
  $$ insert into public.menu_categories (slug, name, position) values ('teste-menu', 'Duplicado', 97) $$,
  '23505', null, 'slugs are unique');
select throws_ok(
  $$ insert into public.menu_items (category_id, name, type, position)
     values ('00000000-0000-4000-8000-000000000001', '   ', 'incluido', 2) $$,
  '23514', null, 'names cannot be blank');
select throws_ok(
  $$ delete from public.menu_categories where id = '00000000-0000-4000-8000-000000000001' $$,
  '23503', null, 'a category with items cannot be deleted');

-- updated_at follows updates
update public.menu_items set updated_at = now() - interval '1 day' where id = '00000000-0000-4000-8000-000000000011';
update public.menu_items set name = 'Prato teste 2' where id = '00000000-0000-4000-8000-000000000011';
select ok(
  (select updated_at > now() - interval '1 minute' from public.menu_items where id = '00000000-0000-4000-8000-000000000011'),
  'updated_at is refreshed on update');

-- As anon (a website visitor): read yes, write no
set local role anon;
select isnt_empty($$ select 1 from public.menu_items where id = '00000000-0000-4000-8000-000000000011' $$, 'anon can read menu items');
select isnt_empty($$ select 1 from public.menu_categories where slug = 'teste-menu' $$, 'anon can read categories');
select throws_ok(
  $$ insert into public.menu_categories (slug, name, position) values ('anon', 'Anon', 96) $$,
  '42501', null, 'anon cannot insert categories');
select throws_ok(
  $$ update public.menu_items set is_available = false where id = '00000000-0000-4000-8000-000000000011' $$,
  '42501', null, 'anon cannot mark a dish unavailable');
reset role;

-- As authenticated (a signed-in staff account, before staff roles exist): read yes, write no
set local role authenticated;
select throws_ok(
  $$ delete from public.menu_items where id = '00000000-0000-4000-8000-000000000011' $$,
  '42501', null, 'authenticated cannot delete menu items');
select throws_ok(
  $$ update public.menu_categories set name = 'X' where slug = 'teste-menu' $$,
  '42501', null, 'authenticated cannot rename categories');
reset role;

select * from finish();
rollback;
