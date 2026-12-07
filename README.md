# CREMABONN — Digital Bakery & Café Menu

A premium, mobile-first digital menu for **CREMABONN**, a bakery and café brand in
Kolkata. Visitors browse the menu, search products and explore categories, then
place their order **at the counter**. There is intentionally no cart, checkout,
payment or customer login.

## Tech stack

- **Next.js 15** (App Router) + **React 19**
- **TypeScript**
- **Tailwind CSS** (custom cream / beige / gold design system)
- **lucide-react** icons
- **Supabase** client wired up for future admin/product management (unused today)
- **Vercel**-ready production build

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
```

Node.js 18.18+ is required.

## Where the menu data comes from

`data/products.json` was synced from CREMABONN's live catalogue
(`cremabonn.in`, WooCommerce Store API). It contains **75 real products with
published INR prices and photography** — no product names or prices are invented.

Product photography is downloaded into `public/products` (and brand assets into
`public/brand`) and converted to WebP by `scripts/fetch-images.mjs`, so the site
does not depend on the upstream server at runtime:

```bash
node scripts/fetch-images.mjs
```

`data/menu.ts` maps those products into the presentation categories used by the
site and exposes `products`, `categories` and `formatPrice`.

> **Beverages:** the coffee / tea / mocktails / fizz / cold coffee / milkshakes /
> crushers menu is served in-store and is **not published online**. The site
> shows an elegant "available at the counter" panel instead of inventing drinks
> or prices. To list them, add verified items to `data/products.json` with
> `"category": "beverages"` — they will appear automatically.

Outlet names, addresses and phone numbers in `data/site.ts` are taken from the
official CREMABONN website. Opening hours are deliberately not hard-coded
because verified times were not available; the UI asks visitors to call the
branch instead.

## Structure

```
app/
  layout.tsx        Metadata, fonts, accessibility skip link
  page.tsx          Page composition + JSON-LD (Bakery schema)
  globals.css       Tailwind + design tokens
  sitemap.ts        /sitemap.xml
  robots.ts         /robots.txt
components/
  Header.tsx        Sticky nav + mobile menu
  Hero.tsx          Brand hero
  MenuNotice.tsx    "Found something you love?" counter notice
  MenuBrowser.tsx   Search + category navigation + sticky toolbar
  ProductCard.tsx   Product card with veg / non-veg marker
  Outlets.tsx       Outlet cards
  Footer.tsx        Contact, socials, counter reminder
data/
  products.json     Real catalogue data (synced from cremabonn.in)
  menu.ts           Types, category mapping, helpers
  site.ts           Brand, contact and outlet details
lib/
  supabase.ts       Optional Supabase browser client
```

## Future expansion (admin & Supabase)

The architecture keeps the data layer separate from the UI so it can move to
Supabase without restructuring:

1. Create `products`, `categories` and `outlets` tables.
2. Add a server-only Supabase client (service role) for admin routes.
3. Protect `/admin` with Supabase Auth and row-level security.
4. Replace the static import in `data/menu.ts` with a Supabase query
   (`revalidate` or server component fetch).

None of these surfaces are exposed publicly today.

## Live site

Deployed on GitHub Pages: **https://zaidhostinglogin208-blip.github.io/**

The Pages build is a static export (`STATIC_EXPORT=1 npm run build` → `out/`),
published from the `zaidhostinglogin208-blip.github.io` repository.

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import it in Vercel and deploy (framework auto-detected as Next.js).
3. Optionally set `NEXT_PUBLIC_SITE_URL` to the production domain so the
   sitemap and robots files point at it.
4. Add `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` only when the
   Supabase features are actually enabled.

## Quality checks

- `npm run build` completes with no TypeScript errors.
- Responsive at mobile, tablet and desktop widths.
- Search covers product names, descriptions and category labels, with a clear
  empty state.
- Category chips scroll to sections and highlight the section in view.
- The counter-order notice is visible near the top of the menu.
- No cart, checkout, payment or login flows exist anywhere in the UI.
