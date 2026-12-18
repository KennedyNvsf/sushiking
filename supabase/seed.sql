-- Development and demo data only (CLAUDE.md). Never real customer data: the repository is public.

-- Menu (#6): the example menu from Figma "Cardápio · category states" (112:981), marked
-- "Menu provisório: pratos e preços a confirmar com o restaurante". Extras and drinks carry
-- Figma's placeholder price (€ 0,00) until the client sends the real menu (due 13 Jan).
insert into public.menu_categories (slug, name, description, position) values
  ('entradas', 'Entradas', null, 1),
  ('sushi-sashimi', 'Sushi & Sashimi', null, 2),
  ('temaki', 'Temaki', null, 3),
  ('especiais', 'Especiais', null, 4),
  ('cozinha-chinesa', 'Cozinha chinesa', null, 5),
  ('grelhados', 'Grelhados', null, 6),
  ('sobremesas', 'Sobremesas', 'Para o fim da ronda. Feitas na casa, a frio ou a estalar.', 7),
  ('bebidas', 'Bebidas', 'Sumos naturais espremidos na hora, cerveja japonesa e chá.', 8);

insert into public.menu_items (category_id, name, description, type, price_cents, position)
select c.id, i.name, i.description, i.type::public.menu_item_type, i.price_cents, i.position
from (values
  ('entradas', 'Crepe de legumes', 'Estaladiço, com molho agridoce.', 'incluido', null, 1),
  ('entradas', 'Sushi frito', 'Roll panado com queijo creme.', 'incluido', null, 2),
  ('entradas', 'Gyoza de camarão', 'Seis unidades, grelhadas na chapa.', 'extra', 0, 3),
  ('sushi-sashimi', 'Sashimi de salmão', 'Fatias finas, cortadas na hora.', 'incluido', null, 1),
  ('sushi-sashimi', 'Nigiri braseado', 'Passado no maçarico à sua frente.', 'incluido', null, 2),
  ('sushi-sashimi', 'Uramaki aburi teriyaki', 'Salmão braseado, abacate, sésamo.', 'incluido', null, 3),
  ('sushi-sashimi', 'Sashimi de atum', 'Atum vermelho, quando disponível.', 'extra', 0, 4),
  ('temaki', 'Temaki de salmão', 'Cone de alga com arroz e salmão.', 'incluido', null, 1),
  ('temaki', 'Temaki de camarão panado', 'Com maionese picante.', 'incluido', null, 2),
  ('especiais', 'Gunkan de salmão picante', 'Salmão picado com maionese picante.', 'incluido', null, 1),
  ('especiais', 'Barco do chef', 'Seleção da cozinha, para partilhar.', 'extra', 0, 2),
  ('cozinha-chinesa', 'Camarão e novilho na chapa', 'Servido a chiar, com cebola e pimento.', 'incluido', null, 1),
  ('cozinha-chinesa', 'Arroz chau-chau', 'Ovo, fiambre e ervilhas.', 'incluido', null, 2),
  ('cozinha-chinesa', 'Massa frita com legumes', null, 'incluido', null, 3),
  ('grelhados', 'Espetadas de frango', 'Grelhadas, com molho teriyaki.', 'incluido', null, 1),
  ('grelhados', 'Espetadas de camarão', null, 'incluido', null, 2),
  ('sobremesas', 'Gelado frito', 'Baunilha em massa crocante.', 'incluido', null, 1),
  ('sobremesas', 'Fruta da época', null, 'incluido', null, 2),
  ('bebidas', 'Água das Pedras', null, 'bebida', 0, 1),
  ('bebidas', 'Sumo de maracujá', 'Natural, feito na hora.', 'bebida', 0, 2),
  ('bebidas', 'Cerveja Asahi', '33 cl', 'bebida', 0, 3)
) as i (category_slug, name, description, type, price_cents, position)
join public.menu_categories c on c.slug = i.category_slug;
