// Generates supabase/setup.sql from the real catalogue in data/products.json.
// Run: node scripts/generate-supabase-sql.mjs
import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const rawJson = await fs.readFile(path.join(root, "data", "products.json"), "utf8");
const products = JSON.parse(rawJson.replace(/^\uFEFF/, ""));

function assignCategory(name, wooCategory) {
  if (/brownie/i.test(name)) return "brownies";
  switch (wooCategory) {
    case "cookies": return "cookies";
    case "breads_loafs": return "breads";
    case "savouries": return "savouries";
    case "chitale-bandhu": return "addons";
    case "birthday_celebration_cakes":
    case "customized": return "cakes";
    case "sweet-treats":
      if (/pastry|swiss roll|slice|forest|butterscotch|delight/i.test(name)) return "pastries";
      if (/tart|lava|mud pie|overload/i.test(name)) return "cakes";
      return "desserts";
    default: return "desserts";
  }
}

const categories = [
  ["savouries", "Veg & Non-Veg Savouries", "Flaky puffs, patties and stuffed bakes, fresh from the oven.", 10],
  ["pastries", "Pastries", "Light sponge, silky cream and a little everyday joy.", 20],
  ["brownies", "Brownies", "Dense, fudgy and unapologetically chocolate.", 30],
  ["cakes", "Cakes & Tarts", "Celebration cakes and tarts, made for the moment.", 40],
  ["breads", "Breads & Loaves", "Slow-baked loaves to take home for the table.", 50],
  ["cookies", "Cookies", "Crisp, buttery and baked in small batches.", 60],
  ["desserts", "Desserts", "Cheesecakes, mousse and little layered indulgences.", 70],
  ["addons", "Add-ons", "A few extra favourites to take home.", 80],
  ["beverages", "Beverages", "Coffee, tea, coolers and shakes, served at the counter.", 90],
];

const q = (value) => `'${String(value ?? "").replace(/'/g, "''")}'`;

const categorySql = categories
  .map(([key, label, blurb, order]) => `  (${q(key)}, ${q(label)}, ${q(blurb)}, ${order})`)
  .join(",\n");

const productSql = products
  .map((p) => {
    const category = assignCategory(p.name, p.category);
    return `  (${p.id}, ${q(p.name)}, ${q(p.slug)}, ${Number(p.price)}, ${q(category)}, ${q(p.description ?? "")}, ${q(p.image ?? "")}, ${q(p.diet ?? "unknown")}, ${p.available === false ? "false" : "true"})`;
  })
  .join(",\n");

const sql = `-- CREMABONN menu — Supabase schema, security policies and seed data.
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
${categorySql}
on conflict (key) do update
  set label = excluded.label,
      blurb = excluded.blurb,
      sort_order = excluded.sort_order;

insert into public.products (legacy_id, name, slug, price, category, description, image, diet, available) values
${productSql}
on conflict (slug) do nothing;
`;

const outPath = path.join(root, "supabase", "setup.sql");
await fs.mkdir(path.dirname(outPath), { recursive: true });
await fs.writeFile(outPath, sql, "utf8");
console.log(`Wrote ${outPath} (${products.length} products, ${categories.length} categories, ${sql.length} bytes)`);
