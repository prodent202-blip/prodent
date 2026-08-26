# Prodent — project brief for Claude

You are helping develop **Prodent**, a Next.js marketing + catalog website for a real Mauritius company. Stay aligned with the codebase below. Prefer matching existing patterns over inventing new architecture. Do not add e-commerce checkout, user accounts for the public, or dark-mode UI unless asked.

## What this product is

**Prodent Ltd** imports dental and surgical instruments and dental materials from Pakistan and distributes them to dentists, clinics, and surgical supply buyers in Mauritius.

- Legal name: Prodent Ltd
- Brand: Prodent
- Location: Grand Baie, Mauritius
- Public contact (also stored in Supabase `site_settings`, with the same values as code defaults):
  - Email: prodent202@gmail.com
  - Phone: +230 5508 0607
  - WhatsApp: 23055080607
- Conversion path is **WhatsApp enquiry**, not cart/checkout. Product cards open a prefilled WhatsApp message. There are no prices in the catalog.

Tagline: *Quality Dental & Surgical Instruments, Imported from Pakistan, Trusted in Mauritius*

## Stack

- **Next.js 16.3** App Router, **React 19**, **TypeScript** (`strict: true`)
- **pnpm**
- **Tailwind CSS 4** + **shadcn/ui** (`style: base-nova`, `rsc: true`)
- **Supabase**: Postgres, Auth, Storage
- `@supabase/ssr` + `@supabase/supabase-js`
- Deployed on **Netlify** (`netlify.toml`, `@netlify/plugin-nextjs`, Node 20)
- Originally scaffolded with **v0**
- Package name in `package.json` is still `my-project` (cosmetic leftover)

Env vars (see `.env.example`):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only, never expose to the client)

Path alias: `@/*` → repo root.

## Domain model

Three-level catalog:

```
Catalog → Category → Product
```

URLs:

```
/catalog
/catalog/[catalogSlug]
/catalog/[catalogSlug]/[categorySlug]
```

There is **no product detail page**. Products are cards on the category page with image, name, description, and “Enquire on WhatsApp”.

### Tables (inferred from app types + queries)

**`catalogs`**
`id`, `name`, `slug`, `description | null`, `created_at`

**`categories`**
`id`, `catalog_id`, `name`, `slug`, `created_at`

**`products`**
`id`, `catalog_id`, `category_id`, `name`, `slug`, `description | null`, `image_url | null`, `created_at`

**`site_settings`**
`key`, `value` — upserted by key. Known keys:

- `contact_email`
- `contact_phone`
- `contact_location`
- `whatsapp_number` (digits only, no `+` or spaces)
- `whatsapp_message`
- `map_embed_url`

**`profiles`**
Extends `auth.users`: `id`, `email`, `full_name`, `role` (`admin` | `user`), timestamps. A trigger `handle_new_user` inserts a profile on signup.

**Storage bucket:** `product-images` (public). Uploads go through `/api/admin/upload`. Public URLs are `https://*.supabase.co/storage/v1/object/public/**` (allowed in `next.config.mjs`).

SQL migrations live under `supabase/migrations/` and are **gitignored** (`*.sql` in `.gitignore`). They are meant to be run manually in the Supabase SQL editor, not via the CLI.

## Auth / admin

- Email + password via Supabase Auth.
- Admin is **not** just a row in `profiles`. Access is `user.app_metadata.role === 'admin'` (`lib/auth/admin.ts`).
- Login (`POST /api/auth/login`) signs in, then **signs the user out** if they are not admin (403).
- Middleware (`middleware.ts`) only matches `/admin/:path*`. Unauthenticated / non-admin users are redirected to `/admin/login?from=...`. Already-admin users hitting `/admin/login` go to `/admin`.
- Admin can change password at `/admin/settings` → `POST /api/auth/change-password` (min 8 chars; re-verifies current password).

**Two Supabase clients:**

1. **Anon / session client** — `lib/supabase/server.ts` — cookies, used for public reads and auth. Returns `null` if env is missing (public site then falls back to empty catalogs / default contact).
2. **Service-role admin client** — `lib/supabase/admin.ts` — used only in admin API routes after `requireAdminSession()`. Throws if env is missing.

Never use the service-role client on the public site or in client components.

## Routes

### Public (`app/(site)/`, layout is `force-dynamic`)

Layout loads contact from DB (`safeGetContactInfo`) and wraps the tree in `ContactProvider` so WhatsApp buttons work.

| Path | Page |
|------|------|
| `/` | Home: Hero, About teaser, Why choose us, Catalog teaser (first 3 catalogs), CTA |
| `/catalog` | Catalog list |
| `/catalog/[catalogSlug]` | Categories in a catalog |
| `/catalog/[catalogSlug]/[categorySlug]` | Products + client-side search |
| `/about` | Story, mission, vision, values |
| `/contact` | Editable contact details + Google Maps iframe |

Nav: Home, Catalog, About, Contact. Sticky navbar with mobile menu and WhatsApp CTA.

### Admin (`app/admin/`)

| Path | Page |
|------|------|
| `/admin/login` | Login form |
| `/admin` | Dashboard cards |
| `/admin/catalogs` | CRUD catalogs |
| `/admin/categories` | CRUD categories (tied to a catalog) |
| `/admin/products` | CRUD products + image upload |
| `/admin/settings` | Contact fields, map embed URL, change password |

Admin CRUD pages are **client components** that `fetch` the API routes below.

### API

All `/api/admin/*` require an admin session.

- `GET/POST/PUT/DELETE /api/admin/catalogs`
- `GET/POST/PUT/DELETE /api/admin/categories`
- `GET/POST/PUT/DELETE /api/admin/products`
- `GET/PUT /api/admin/settings` — PUT accepts `{ key, value }` or `{ settings: [{ key, value }] }`
- `POST /api/admin/upload` — FormData `file` → Storage → `{ url }`
- `POST /api/auth/login` `{ email, password }`
- `POST /api/auth/logout`
- `POST /api/auth/change-password` `{ currentPassword, newPassword }`

Slugs are generated with `lib/slugify.ts` from the name on create/update.

## Key files

| File | Role |
|------|------|
| `lib/site-config.ts` | Brand name, tagline, description, nav, features, social links |
| `lib/contact.ts` | Contact types, defaults, WhatsApp URL builders |
| `lib/types/catalog.ts` | Catalog/category/product types + default map embed |
| `lib/supabase/queries.ts` | Public reads; `safe*` helpers swallow errors |
| `lib/supabase/admin-queries.ts` | Admin reads via service role |
| `lib/auth/require-admin.ts` | Server-side admin gate |
| `components/contact-provider.tsx` | `useContact()` for client WhatsApp buttons |
| `app/globals.css` | Design tokens (medical teal-blue + navy, light theme) |

Static brand copy lives in `lib/site-config.ts` and page components. Contact/map live in the database so the admin can edit them without a deploy.

## UI / design conventions

- **Light theme only.** Root `<html>` has class `light`. Do not ship a dark public UI.
- Fonts: **Inter** (body), **Manrope** (headings).
- Palette: soft blue-grey background, medical teal-blue `--primary` (`oklch(0.58 0.1 208)`), deep navy `--accent` from the logo wordmark.
- Layout width: `max-w-6xl`, generous padding (`py-16` / `lg:py-24`).
- Cards: `rounded-2xl` / `rounded-3xl`, light border, hover lift (`hover:-translate-y-1`).
- CTAs: full rounded pills (`rounded-full`). WhatsApp brand green `#25D366`.
- Scroll-in animation via `components/reveal.tsx` + `reveal-init` / `reveal-show` utilities. Respect `prefers-reduced-motion`.
- Logo: `/prodent-logo.png`. Hero image: `/images/hero-instruments.png`. Product fallback: `/placeholder.svg`.
- shadcn Button exists; many public CTAs are still custom `<Link>` / `<a>` with Tailwind, not Button.
- Next Image: `images.unoptimized: true`.

## Important behavior

- Public catalog queries use `safeGetCatalogs` / try-catch so a missing DB does not crash the site (empty state + “contact us on WhatsApp”).
- Product WhatsApp message: `Hello Prodent, I'd like to enquire about: ${productName}`.
- Social links in `lib/site-config.ts` are still placeholders (`facebook.com/your-page`, etc.).
- Default map embed is a generic Grand Baie iframe URL, overridable via `map_embed_url`.
- `next.config.mjs` has `typescript.ignoreBuildErrors: true` (legacy; prefer real type-safety when touching files).
- README is still the v0 boilerplate; it is not the source of truth.

## How you should work on this repo

1. Match existing file layout, naming, and Tailwind patterns.
2. Public reads → `createClient()` from `lib/supabase/server.ts`. Mutations / uploads → API route + `requireAdminSession()` + `createAdminClient()`.
3. Do not put secrets, service-role usage, or admin CRUD on the public site.
4. Keep WhatsApp as the primary lead channel unless asked otherwise.
5. SQL files are gitignored; if you write a migration, say that it must be run in the Supabase SQL editor.
6. Do not add a product PDP, cart, prices, or public auth unless requested.
7. Prefer small, focused changes. Do not drive-by refactor `ignoreBuildErrors`, package name, or README unless asked.

## Known gaps / likely next work

- Real Facebook / Instagram / LinkedIn URLs
- Real Google Maps embed
- Catalog content population via admin
- README / package name cleanup
- Turning off `ignoreBuildErrors` once types are clean
- SQL migrations are local-only (gitignored)

## Feeding this to Claude AI (claude.ai projects)

Paste this file into **Project instructions**, or upload it as a knowledge file. Do **not** upload `.env.local`, `SUPABASE_SERVICE_ROLE_KEY`, or admin passwords from SQL migrations.
