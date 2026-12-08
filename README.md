# CREMABONN — Digital Bakery & Café Menu

A premium, mobile-first digital menu for **CREMABONN**, a bakery and café brand in
Kolkata. Visitors browse the menu, search products and explore categories, then
place their order **at the counter**. There is intentionally no cart, checkout,
payment or customer login.

The live menu is controlled by staff from a secure **`/admin`** panel: switching
a product off hides it from guests within seconds.

## Tech stack

- **Next.js 15** (App Router) + **React 19**
- **TypeScript**
- **Tailwind CSS** (custom cream / beige / gold design system)
- **lucide-react** icons
- **Supabase** — Postgres, Auth and Storage with Row Level Security
- **GitHub Pages** static deployment (Vercel-ready too)

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
```

Node.js 18.18+ is required.

Create `.env.local` (see `.env.example`) with the public Supabase values:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable-or-anon-key>
NEXT_PUBLIC_SITE_URL=https://<public-site>
```

These values are browser-safe. Security comes from Row Level Security, not from
hiding the key. **Never** put a Supabase secret/service-role key in this app.

## The live admin panel

Open **`/admin`** (also linked as “Staff login” in the footer) and sign in with a
staff account. The panel lets an admin:

- switch any product **Live / Hidden** with one tap
- edit name, price, category, food type and description
- upload a product photo (stored in Supabase Storage)
- add new products and delete old ones
- search and filter the full catalogue
- see totals for live and hidden items

Changes are written straight to Postgres, so the public menu reflects them on the
next load — no rebuild or redeploy needed.

### Security model

- **Row Level Security** on every table.
- Guests can only `select` products where `available = true`.
- Writes require membership in the private `admins` table.
- The `admins` table is readable only for the signed-in admin's own row.
- Sign-ups are disabled — admin accounts are created by the owner in Supabase.
- Every create/update/delete/availability change is written to `audit_log`.
- The browser only ever receives the publishable key; no service-role key exists
  in the frontend or the repository.

Create a staff account in **Supabase → Authentication → Users → Add user** (enable
“Auto confirm”), then add its UUID to the admin list:

```sql
insert into public.admins (user_id, email)
select id, email from auth.users where email = 'staff@example.com';
```

### Database setup

`supabase/setup.sql` contains the full schema, policies, storage bucket and seed
data for the 75 real products. It is generated from `data/products.json`:

```bash
node scripts/generate-supabase-sql.mjs
SUPABASE_ACCESS_TOKEN=sbp_... node scripts/apply-sql.mjs
```

## Where the menu data comes from

`data/products.json` was synced from CREMABONN's live catalogue
(`cremabonn.in`, WooCommerce Store API). It contains **75 real products with
published INR prices and photography** — no product names or prices are invented.
It seeds the database and acts as a local fallback when Supabase is not
configured.

Product photography is downloaded into `public/products` (and brand assets into
`public/brand`) and converted to WebP by `scripts/fetch-images.mjs`, so the site
does not depend on the upstream server at runtime:

```bash
node scripts/fetch-images.mjs
```

> **Beverages:** the coffee / tea / mocktails / fizz / cold coffee / milkshakes /
> crushers menu is served in-store and is **not published online**. The site
> shows an elegant "available at the counter" panel instead of inventing drinks
> or prices. Once verified items are added in the admin panel under the
> Beverages category, that panel is replaced by the real list automatically.

Outlet names, addresses and phone numbers in `data/site.ts` are taken from the
official CREMABONN website. Opening hours are deliberately not hard-coded
because verified times were not available; the UI asks visitors to call the
branch instead.

## Structure

```
app/
  layout.tsx        Metadata, fonts, accessibility skip link
  page.tsx          Page composition + JSON-LD (Bakery schema)
  admin/page.tsx    Staff-only menu control (noindex)
  globals.css       Tailwind + design tokens
  sitemap.ts        /sitemap.xml
  robots.ts         /robots.txt (disallows /admin)
components/
  Header.tsx        Sticky nav + mobile menu
  Hero.tsx          Brand hero
  MenuNotice.tsx    "Found something you love?" counter notice
  MenuBrowser.tsx   Live menu: search, categories, loading/empty states
  ProductCard.tsx   Product card with veg / non-veg marker
  Outlets.tsx       Outlet cards
  Footer.tsx        Contact, socials, counter reminder
  admin/
    AdminApp.tsx    Auth gate, catalogue table, availability switches
    ProductForm.tsx Add/edit dialog with image upload
data/
  products.json     Real catalogue seed data (synced from cremabonn.in)
  menu.ts           Types, category mapping, helpers
  site.ts           Brand, contact and outlet details
lib/
  supabase.ts       Browser Supabase client (publishable key only)
  menu-client.ts    Queries + mapping shared by the menu and the admin
supabase/
  setup.sql         Schema, RLS policies, storage bucket, seed data
scripts/
  fetch-images.mjs         Download + convert product photography
  generate-supabase-sql.mjs Regenerate setup.sql from products.json
  apply-sql.mjs             Apply SQL through the Management API
```

## Live site

Deployed on GitHub Pages: **https://zaidhostinglogin208-blip.github.io/**

Admin panel: **https://zaidhostinglogin208-blip.github.io/admin/**

The Pages build is a static export (`STATIC_EXPORT=1 npm run build` → `out/`),
published from the `zaidhostinglogin208-blip.github.io` repository. The static
shell fetches the live menu from Supabase in the browser, so availability and
prices stay current between deployments.

## Deploying

### GitHub Pages (current)

```bash
STATIC_EXPORT=1 npm run build
# copy out/ into the zaidhostinglogin208-blip.github.io repository and push
```

### Vercel

1. Import the repository in Vercel (Next.js is auto-detected).
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and
   `NEXT_PUBLIC_SITE_URL`.
3. Deploy. No server-only keys are needed.

## Quality checks

- `npm run build` completes with no TypeScript errors.
- Responsive at mobile, tablet and desktop widths.
- Search covers product names, descriptions and category labels, with a clear
  empty state.
- Category chips scroll to sections and highlight the section in view.
- The counter-order notice is visible near the top of the menu.
- Guests only ever receive available products; hidden items are absent from the
  API response.
- Admin mutations are blocked for anonymous visitors by RLS.
- `/admin` is `noindex` and disallowed in `robots.txt`.
- No cart, checkout, payment or customer login flows exist anywhere in the UI.
