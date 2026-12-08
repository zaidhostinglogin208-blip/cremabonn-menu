-- CREMABONN menu — Supabase schema, security policies and seed data.
-- Safe to run more than once: it only creates what is missing and never
-- overwrites product edits made later from the admin panel.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table if not exists public.categories (
  key         text primary key,
  label       text not null,
  blurb       text not null default '',
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

create table if not exists public.products (
  id          bigint primary key generated always as identity,
  legacy_id   bigint unique,
  name        text not null,
  slug        text not null unique,
  price       numeric(10, 2) not null check (price >= 0),
  category    text not null references public.categories(key) on update cascade,
  description text not null default '',
  image       text not null default '',
  diet        text not null default 'unknown' check (diet in ('veg', 'non-veg', 'unknown')),
  available   boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category);
create index if not exists products_available_idx on public.products (available);

-- Only the people listed here can change the menu.
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_log (
  id         bigint primary key generated always as identity,
  actor      uuid default auth.uid(),
  action     text not null,
  product_id bigint,
  details    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_touch_updated_at on public.products;
create trigger products_touch_updated_at
before update on public.products
for each row execute function public.touch_updated_at();

-- Security-definer helper so policies can check admin membership without
-- exposing the admins table.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.products   enable row level security;
alter table public.categories enable row level security;
alter table public.admins     enable row level security;
alter table public.audit_log  enable row level security;

-- Products: everyone may read available items; admins may read and write all.
drop policy if exists "products public read available" on public.products;
create policy "products public read available"
  on public.products for select
  using (available = true or public.is_admin());

drop policy if exists "products admin insert" on public.products;
create policy "products admin insert"
  on public.products for insert
  with check (public.is_admin());

drop policy if exists "products admin update" on public.products;
create policy "products admin update"
  on public.products for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "products admin delete" on public.products;
create policy "products admin delete"
  on public.products for delete
  using (public.is_admin());

-- Categories: public read, admin write.
drop policy if exists "categories public read" on public.categories;
create policy "categories public read"
  on public.categories for select
  using (true);

drop policy if exists "categories admin write" on public.categories;
create policy "categories admin write"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- Admins: a user may only see their own admin row. No writes via the API —
-- new admins are added from the Supabase dashboard or SQL editor only.
drop policy if exists "admins read self" on public.admins;
create policy "admins read self"
  on public.admins for select
  using (user_id = auth.uid());

-- Audit log: admins can read and append.
drop policy if exists "audit admin read" on public.audit_log;
create policy "audit admin read"
  on public.audit_log for select
  using (public.is_admin());

drop policy if exists "audit admin insert" on public.audit_log;
create policy "audit admin insert"
  on public.audit_log for insert
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.products to anon;
grant select on public.categories to anon;
grant select, insert, update, delete on public.products to authenticated;
grant select, insert, update, delete on public.categories to authenticated;
grant select on public.admins to authenticated;
grant select, insert on public.audit_log to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- ---------------------------------------------------------------------------
-- Product images (Supabase Storage)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "product images public read" on storage.objects;
create policy "product images public read"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "product images admin insert" on storage.objects;
create policy "product images admin insert"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product images admin update" on storage.objects;
create policy "product images admin update"
  on storage.objects for update
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product images admin delete" on storage.objects;
create policy "product images admin delete"
  on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());

-- ---------------------------------------------------------------------------
-- Seed data (real CREMABONN catalogue)
-- ---------------------------------------------------------------------------
insert into public.categories (key, label, blurb, sort_order) values
  ('savouries', 'Veg & Non-Veg Savouries', 'Flaky puffs, patties and stuffed bakes, fresh from the oven.', 10),
  ('pastries', 'Pastries', 'Light sponge, silky cream and a little everyday joy.', 20),
  ('brownies', 'Brownies', 'Dense, fudgy and unapologetically chocolate.', 30),
  ('cakes', 'Cakes & Tarts', 'Celebration cakes and tarts, made for the moment.', 40),
  ('breads', 'Breads & Loaves', 'Slow-baked loaves to take home for the table.', 50),
  ('cookies', 'Cookies', 'Crisp, buttery and baked in small batches.', 60),
  ('desserts', 'Desserts', 'Cheesecakes, mousse and little layered indulgences.', 70),
  ('addons', 'Add-ons', 'A few extra favourites to take home.', 80),
  ('beverages', 'Beverages', 'Coffee, tea, coolers and shakes, served at the counter.', 90)
on conflict (key) do update
  set label = excluded.label,
      blurb = excluded.blurb,
      sort_order = excluded.sort_order;

insert into public.products (legacy_id, name, slug, price, category, description, image, diet, available) values
  (584, 'Bakarwadi (500g)', 'bakarwadi-500g', 200, 'addons', 'Chitale Bandhu’s iconic Bakarwadi has crispy, golden-brown spirals filled with a flavourful blend of sweet, spicy, and tangy spices, delivering the perfect crunch in every bite. A delicious traditional snack, perfect for tea-time, celebrati.', '/products/bakarwadi-500g.webp', 'unknown', true),
  (581, 'Bakarwadi (250g)', 'bakarwadi-250g', 100, 'addons', 'Chitale Bandhu’s iconic Bakarwadi has crispy, golden-brown spirals filled with a flavourful blend of sweet, spicy, and tangy spices, delivering the perfect crunch in every bite. A delicious traditional snack, perfect for tea-time, celebrati.', '/products/bakarwadi-250g.webp', 'unknown', true),
  (564, 'Classic Chicken Burger', 'classic-chicken-burger', 80, 'savouries', 'A soft sesame bun packed with juicy chicken patty and a creamy herbed sauce that melts into every bite.', '/products/classic-chicken-burger.webp', 'non-veg', true),
  (562, 'Cheese Burst Chicken Puff', 'cheese-burst-chicken-puff', 85, 'savouries', 'Flaky, buttery puff layered with gooey melted cheese, shredded spicy chicken cobbler and a hint of spice in every crisp bite.', '/products/cheese-burst-chicken-puff.webp', 'non-veg', true),
  (557, 'Cocoa Swiss Roll', 'cocoa-swiss-roll', 70, 'pastries', 'A light chocolate sponge rolled with silky cream filling, finished with a chocolate ganache and rich cocoa dust.', '/products/cocoa-swiss-roll.webp', 'unknown', true),
  (555, 'Blueberry Velvet Slice', 'blueberry-velvet-slice', 55, 'pastries', 'A soft, layered cake glazed in a glossy blueberry finish with a delicate, creamy center.', '/products/blueberry-velvet-slice.webp', 'unknown', true),
  (550, 'Chicken Stuffed Bread Roll', 'chicken-stuffed-bread-roll', 75, 'savouries', 'A baked bread roll filled with a tangy, cheesy pizza-style filling and seasoned veggies, finished with a rich cheese sauce drizzle for an extra indulgent bite.', '/products/chicken-stuffed-bread-roll.webp', 'non-veg', true),
  (548, 'Italian Tie', 'italian-tie', 80, 'savouries', 'A soft, golden knot bun stuffed with spiced paneer, melted cheese and herbs.', '/products/italian-tie.webp', 'unknown', true),
  (546, 'Cheese Melt Veg Sandwich', 'cheese-melt-veg-sandwich', 90, 'savouries', 'A toasted sandwich with seasoned vegetables and topped with melted cheese and spices, offering a warm, gooey, and comforting bite.', '/products/cheese-melt-veg-sandwich.webp', 'veg', true),
  (544, 'Chicken Pocket', 'chicken-pocket', 70, 'savouries', 'A soft, golden-baked pizza square topped with juicy chicken, melted cheese, and tangy pizza sauce, delivering a rich, comforting, and flavour-packed bite.', '/products/chicken-pocket.webp', 'non-veg', true),
  (542, 'Paneer Stuffed Spring Roll', 'paneer-stuffed-spring-roll', 70, 'savouries', 'A soft baked bread filled with a creamy, spicy paneer, rolled and topped with a glossy sauce drizzle and herbs for a bold, indulgent bite.', '/products/paneer-stuffed-spring-roll.webp', 'veg', true),
  (540, 'Chicken Stuffed Spring Roll', 'chicken-stuffed-spring-roll', 80, 'savouries', 'A soft baked bread stuffed with a rich, spicy chicken filling, rolled and topped with a glossy sauce drizzle and herbs for a bold, indulgent bite.', '/products/chicken-stuffed-spring-roll.webp', 'non-veg', true),
  (538, 'Chicken Cobb Crust', 'chicken-cobb-crust', 75, 'savouries', 'A buttery, flaky crust filled with rich, seasoned chicken cobbler, baked to golden perfection for a hearty and comforting bite.', '/products/chicken-cobb-crust.webp', 'non-veg', true),
  (533, 'Choco Dessert Glass', 'choco-dessert-glass', 70, 'desserts', 'A decadent layered chocolate dessert with soft cake, rich ganache mousse, and light cream.', '/products/choco-dessert-glass.webp', 'unknown', true),
  (532, 'Biscoff Mousse Cup', 'biscoff-mousse-cup', 60, 'desserts', 'A smooth and airy mousse layered with rich, caramelised Biscoff spread.', '/products/biscoff-mousse-cup.webp', 'unknown', true),
  (530, 'Mud Pie Cake', 'mud-pie-cake', 100, 'cakes', 'A dense, indulgent chocolate cake layered with rich ganache and a gooey center, delivering an intense, melt-in-your-mouth cocoa experience.', '/products/mud-pie-cake.webp', 'unknown', true),
  (527, 'Pineapple Pastry', 'pineapple-pastry-2', 50, 'pastries', 'A light and fluffy sponge layered with fresh pineapple and whipped cream, delivering a refreshing burst of tropical sweetness in every bite.', '/products/pineapple-pastry-2.webp', 'unknown', true),
  (525, 'Caramel Pie Pudding', 'caramel-pie-pudding', 80, 'desserts', 'A luscious layered dessert of silky caramel and creamy pudding, offering a rich, velvety sweetness in every spoonful.', '/products/caramel-pie-pudding.webp', 'unknown', true),
  (523, 'Cloud Bun', 'cloud-bun', 70, 'desserts', 'A soft, cloud-like bun filled with luscious butter and cream, finished with a delicate dusting of powdered sugar for a light, melt-in-your-mouth indulgence.', '/products/cloud-bun.webp', 'unknown', true),
  (521, 'Caramel Cheesecake', 'caramel-cheesecake', 100, 'desserts', 'A silky, creamy cheesecake layered with buttery caramel, delivering a perfect balance of rich sweetness and smooth indulgence in every bite.', '/products/caramel-cheesecake.webp', 'unknown', true),
  (519, 'Choco Rum Ball', 'choco-rum-ball', 50, 'desserts', 'A rich, bite-sized chocolate truffle infused with a hint of rum flavor, rolled to perfection for a deep, indulgent finish.', '/products/choco-rum-ball.webp', 'unknown', true),
  (505, 'Chicken Double-Deck Pizza Slice', 'chicken-double-decker', 80, 'savouries', 'Soft baked bread stuffed with a generous layer of spicy shredded chicken and cheesy pizza-style filling, topped with zesty sauce drizzle and fresh herbs for a bold bite.', '/products/chicken-double-decker.webp', 'non-veg', true),
  (504, 'Creamy Chicken Sandwich', 'creamy-chicken-sandwich', 70, 'savouries', 'Shredded tender chicken tossed in creamy mayo seasoning, layered inside soft white bread.', '/products/creamy-chicken-sandwich.webp', 'non-veg', true),
  (499, 'Choco Lava Ooze', 'ooze-cake', 60, 'cakes', 'A dark chocolate molten lava cake, and its centre oozing with warm, gooey chocolate.', '/products/ooze-cake.webp', 'unknown', true),
  (497, 'ChocoTaco Swirl', 'chocotaco-swirl', 80, 'desserts', 'A decadent chocolate dessert taco', '/products/chocotaco-swirl.webp', 'unknown', true),
  (490, 'Korean Bun', 'korean-bun', 80, 'savouries', 'A Best Seller soft, fluffy bread with melted butter, savory herbs and garlic on top and oozing with cream cheese filling inside. A delicious balance of softness inside and golden texture outside. Perfect as a snack or light treat.', '/products/korean-bun.webp', 'unknown', true),
  (488, 'Blueberry Cheesecake', 'blueberry-cheesecake', 100, 'desserts', 'A rich, creamy dessert made with smooth cream cheese layered over a buttery biscuit crust, topped with a glossy blueberry compote. The sweet-tangy burst of blueberries perfectly balances the velvety filling, creating a luscious, melt-in-the.', '/products/blueberry-cheesecake.webp', 'unknown', true),
  (485, 'Chicken Puff', 'chicken-patty', 65, 'savouries', 'A light, flaky pastry filled with a savory, spiced chicken mixture. The crisp golden layers on the outside contrast perfectly with the soft, juicy filling inside, typically made with small chicken chunks, onions, mild spices, and herbs. It’.', '/products/chicken-patty.webp', 'non-veg', true),
  (483, 'Almond Biscotti', 'almond-biscotti', 190, 'cookies', 'Crunchy and aromatic, this twice-baked Italian-style biscotti blends roasted almonds with buttery sweetness for a refined, nutty bite.', '/products/almond-biscotti.webp', 'unknown', true),
  (481, 'Pistachio Biscotti', 'pistachio-biscotti', 200, 'cookies', 'A crisp, twice-baked Italian-style cookie studded with premium pistachios, offering buttery crunch with a delicate vanilla finish.', '/products/pistachio-biscotti.webp', 'unknown', true),
  (479, 'Dry Fruits Cookies', 'dry-fruits-cookies', 200, 'cookies', 'Loaded with premium pistachios, almonds, and cashews, this rich cookie offers a crunchy medley of nuts in a buttery base.', '/products/dry-fruits-cookies.webp', 'unknown', true),
  (477, 'Honey Oats Cookies', 'honey-oats-cookies', 190, 'cookies', 'Made with wholesome oats and natural honey, this cookie offers a hearty texture with gentle sweetness and comforting flavor.', '/products/honey-oats-cookies.webp', 'unknown', true),
  (475, 'Coconut Cookies (200 g)', 'coconut-cookies-200-g', 180, 'cookies', 'Infused with coconut flakes and creamy coconut richness, this cookie offers tropical sweetness with a soft, melt-in-the-mouth texture.', '/products/coconut-cookies-200-g.webp', 'unknown', true),
  (472, 'Punjabi Atta Cookies', 'punjabi-atta-cookies', 170, 'cookies', 'Made with wholesome whole wheat flour, this traditional Punjabi-style cookie offers a rustic, home-style flavor with a crisp texture and comforting sweetness in every bite.', '/products/punjabi-atta-cookies.webp', 'unknown', true),
  (434, 'Classic Fudge Brownie', 'brownie', 100, 'brownies', 'A rich, fudgy Brownie with a melt-in-the-mouth centre and deep chocolate flavour in every bite, a perfect treat for dessert lovers and sweet indulgence anytime.', '/products/brownie.webp', 'unknown', true),
  (430, 'Pistachio Slice', 'pista-pastry', 50, 'pastries', 'A rich and flavourful Pista Pastry infused with the nutty essence of pistachios. Smooth cream and delicate layers come together to create a truly elegant and delightful dessert experience.', '/products/pista-pastry.webp', 'unknown', true),
  (427, 'Bento Cake (250 gm)', 'bento-cake-250-gm', 250, 'cakes', 'A perfectly sized Bento Cake, ideal for personal celebrations or sharing with someone special. Soft, creamy, and beautifully decorated, a delightful treat for any occasion!', '/products/bento-cake-250-gm.webp', 'unknown', true),
  (390, 'Black Forest (500 gm)', 'black-forest-500-gm', 450, 'cakes', 'A classic Black Forest Cake layered with rich chocolate sponge, whipped cream, and juicy cherries, a timeless indulgence that never goes out of style!', '/products/black-forest-500-gm.webp', 'unknown', true),
  (372, 'Pineapple Cake (500 gm)', 'pineapple-celebration-cake-500-gms', 450, 'cakes', 'A delightful Pineapple Cake with smooth cream and delicious pineapple bites, a perfect mix of freshness and sweetness in every slice!', '/products/pineapple-celebration-cake-500-gms.webp', 'unknown', true),
  (359, 'Fruit Bread', 'fruit-bread', 60, 'breads', 'A soft, lightly sweet Fruit Bread speckled with colourful candied fruits and raisins. Golden brown on the outside and tender inside, it’s perfect for tea-time treats or a wholesome breakfast delight.', '/products/fruit-bread.webp', 'unknown', true),
  (357, 'Fruit Bun', 'fruit-bun', 20, 'breads', 'Soft &amp; delicious hand sized round bread bun flavored with infused fruits, fruit peels, nuts &amp; seeds, perfectly spiced, fluffy & moist.', '/products/fruit-bun.webp', 'unknown', true),
  (356, 'Burger Bun', 'burger-bun', 40, 'breads', 'Palm sized, dome shaped flat bottomed bread, vaguely sweet &amp; golden yellow in color that can be sliced into &amp; packed with a choice of ingredients, perfect for a burger.', '/products/burger-bun.webp', 'unknown', true),
  (355, 'Multi Grain Bread', 'multi-grain-bread-2', 70, 'breads', 'A hearty Multigrain Bread made with a wholesome blend of grains and seeds. Soft yet dense in texture, it offers a nutty flavour and nourishing goodness, perfect for a healthy breakfast or sandwiches.', '/products/multi-grain-bread-2.webp', 'unknown', true),
  (354, 'Brown Bread', 'brown-bread-2', 60, 'breads', 'Light, soft Bread, rich in fibre content, made with whole wheat, characterized by its darker brown color due to ingredients such as molasses &amp; rye in it.', '/products/brown-bread-2.webp', 'unknown', true),
  (346, 'Milk Bread', 'milk-bread-2', 50, 'breads', 'Light, fluffy white Asian style Bread made with flour, milk, yeast, sugar, salt & butter, perfect for a quality tea- time.', '/products/milk-bread-2.webp', 'unknown', true),
  (289, 'Kaju Butter Cookie (200gm)', 'kaju-butter-cookies', 180, 'cookies', 'A rich and nutty delight, these classic cookies are crafted with pure butter and generously packed with crunchy cashew nuts.', '/products/kaju-butter-cookies.webp', 'unknown', true),
  (283, 'Jeera Salted Cookie (200 gm)', 'jeera-salted-cookies', 150, 'cookies', 'Savory and aromatic cookies made with butter and flavoured with roasted cumin seeds and a light touch of salt—perfect for teatime.', '/products/jeera-salted-cookies.webp', 'unknown', true),
  (281, 'Peanut Butter Cookie (200gm)', 'peanut-butter-cookies', 160, 'cookies', 'Classic, flat, and crispy cookies bursting with the rich flavour of peanut butter, delivering a crunchy, nutty experience in every bite.', '/products/peanut-butter-cookies.webp', 'unknown', true),
  (279, 'Chilli Coriander Cookie (200gm)', 'chilli-coriander-cookies', 190, 'cookies', 'Bold and spicy savory cookies with a crisp texture, made by blending green chilli, coriander, and a dash of Indian spices for a fiery bite.', '/products/chilli-coriander-cookies.webp', 'unknown', true),
  (275, 'Double Choco Cookies', 'double-choco-cookies', 190, 'cookies', '', '/products/double-choco-cookies.webp', 'unknown', true),
  (271, 'Choco Lava Tart', 'chocolate-tart-2', 40, 'cakes', 'A tender, sweet pastry shell filled with velvety dark chocolate and baked to perfection, offering a rich and satisfying finish.', '/products/chocolate-tart-2.webp', 'unknown', true),
  (257, 'Choco Glaze Donut', 'donut', 60, 'desserts', 'A classic ring-shaped pastry made from sweet, leavened dough, filled with rich chocolate and finished with a glossy chocolate ganache glaze and playful sprinkles.', '/products/donut.webp', 'unknown', true),
  (251, 'Blueberry Cake (250 gm)', 'blueberry-celebration-cake', 250, 'cakes', 'A delightful Blueberry Cake with smooth cream and rich blueberry filling, a perfect mix of fruity freshness and sweetness in every bite!', '/products/blueberry-celebration-cake.webp', 'unknown', true),
  (247, 'Cheese Corn Bake-Roll', 'cheese-corn-roll', 60, 'savouries', 'A flavourful mix of sweet corn, cheese, and aromatic spices wrapped in Indian bread and baked to a crunchy finish.', '/products/cheese-corn-roll.webp', 'unknown', true),
  (245, 'Chicken Cheese Pie', 'chicken-cheese-pie', 70, 'savouries', 'A savory pie filled with tender, spiced chicken and rich, gooey cheese, all wrapped in a buttery, flaky pastry crust.', '/products/chicken-cheese-pie.webp', 'non-veg', true),
  (243, 'Chicken Hot Dog', 'chicken-hot-dog', 80, 'savouries', 'Minced chicken seasoned with spices, nestled in a slit hot dog bun, topped with melted cheese, and baked until perfectly golden', '/products/chicken-hot-dog.webp', 'non-veg', true),
  (241, 'Paneer Double-Deck Pizza Slice', 'double-deck-pizza', 70, 'savouries', 'A delicious two-layered pizza bite with spiced Indian cottage cheese filling and toppings sandwiched between and layered on top of perfectly baked crusts.', '/products/double-deck-pizza.webp', 'veg', true),
  (239, 'Paneer Hot Dog', 'paneer-hot-dog', 70, 'savouries', 'A soft hot dog bun generously filled with spicy, flavourful Indian cottage cheese, fresh vegetables, and tangy sauces for a perfect bite.', '/products/paneer-hot-dog.webp', 'veg', true),
  (235, 'Biscoff Cheesecake', 'biscoff-cheesecake', 105, 'desserts', 'A smooth, creamy Cheesecake Pastry with a rich texture and a hint of sweetness. Each bite offers a perfect balance of flavour, indulgent, elegant, and simply irresistible.', '/products/biscoff-cheesecake.webp', 'unknown', true),
  (233, 'Classic Choco Pastry', 'chocolate-pastry', 50, 'pastries', 'A timeless classic featuring soft, moist sponge enriched with the deep, irresistible flavour of pure chocolate.', '/products/chocolate-pastry.webp', 'unknown', true),
  (231, 'Red Velvet Cream Slice', 'red-velvet-2', 50, 'pastries', 'A soft and creamy Red Velvet Pastry known for its rich texture and signature red color. Lightly sweet and beautifully layered, a treat that’s as eye-catching as it is delicious.', '/products/red-velvet-2.webp', 'unknown', true),
  (229, 'Triple Chocolate Overload', 'triple-chocolate-pastry', 100, 'cakes', 'A decadent indulgence crafted with three layers of velvety dark chocolate sponge, filled with rich, silky chocolate ganache for an intense chocolate experience.', '/products/triple-chocolate-pastry.webp', 'unknown', true),
  (118, 'Customized Cake (2 pound)', 'car-cake-2-pound', 1500, 'cakes', '', '/products/car-cake-2-pound.webp', 'unknown', true),
  (116, 'Customized Cake (700 gm)', 'anniversary-cake-700-gm', 1000, 'cakes', '', '/products/anniversary-cake-700-gm.webp', 'unknown', true),
  (114, 'Customized Cake (500 gm)', 'birthday-cake-500-gm', 800, 'cakes', '', '/products/birthday-cake-500-gm.webp', 'unknown', true),
  (112, 'Paneer Bake-Roll', 'paneer-roll', 70, 'savouries', 'Soft, spiced Indian cottage cheese wrapped in a delicate dough sheet and baked until golden and tender.', '/products/paneer-roll.webp', 'veg', true),
  (110, 'Cheese Corn Patty', 'cheese-corn-puff', 50, 'savouries', 'A savory delight featuring a creamy blend of sweet corn and cheese, enveloped in a flaky, crispy pastry shell.', '/products/cheese-corn-puff.webp', 'unknown', true),
  (108, 'Mushroom Patty', 'mushroom-patty', 55, 'savouries', 'A flaky, golden pastry filled with a savoury blend of seasoned mushrooms, delivering a warm, earthy and comforting bite.', '/products/mushroom-patty.webp', 'veg', true),
  (106, 'Paneer Patty', 'paneer-patties', 60, 'savouries', 'A flaky, golden puff pastry stuffed with spiced, creamy paneer filling, offering a rich and satisfying savoury bite.', '/products/paneer-patties.webp', 'veg', true),
  (104, 'Garlic Loaf', 'garlic-loaf', 70, 'breads', 'A crusty Garlic Loaf infused with the rich aroma of butter and garlic. Soft on the inside and perfectly crisp on the outside, an irresistible choice for snacking or pairing with soups and pasta.', '/products/garlic-loaf.webp', 'unknown', true),
  (95, 'Choco Kaju Cookies', 'choco-kaju-cookies', 180, 'cookies', 'Delightfully crisp cookies made with premium chocolate and loaded with crunchy cashews, offering a perfect blend of sweetness and texture.', '/products/choco-kaju-cookies.webp', 'unknown', true),
  (93, 'Honey Almond Cookie (200 gm)', 'honey-almond-cookies', 190, 'cookies', 'Crisp and golden treats combining the natural sweetness of honey with the nutty crunch of toasted almonds for a wholesome indulgence.', '/products/honey-almond-cookies.webp', 'unknown', true),
  (89, 'Pizza Cookie (200gm)', 'pizza-cookies', 180, 'cookies', 'A savory twist on the classic cookie—made with butter and cheese, and infused with oregano and aromatic Italian herbs for a uniquely delicious bite.', '/products/pizza-cookies.webp', 'unknown', true),
  (85, 'Caramel Crunch Butterscotch', 'butterscotch-pastry', 50, 'pastries', 'A decadent delight featuring layers of buttery sponge and creamy caramel sauce, topped with crunchy praline granules for a perfect balance of sweetness and texture.', '/products/butterscotch-pastry.webp', 'unknown', true),
  (83, 'White Forest Delight', 'white-forest-pastry', 50, 'pastries', 'Light vanilla sponge soaked in cherry syrup, layered with smooth vanilla frosting, and finished with delicate white chocolate shavings and a cherry topping for a sweet, elegant treat.', '/products/white-forest-pastry.webp', 'unknown', true)
on conflict (slug) do nothing;
