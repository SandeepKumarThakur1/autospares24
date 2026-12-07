# Auto Spares 24 — Automotive Parts Marketplace

**Website:** [autospares24.com](https://autospares24.com)

> **Select your vehicle → see compatible parts → buy the correct part.**

Auto Spares 24 is a multi-seller marketplace for used, new and refurbished car parts.
Its core feature is a **structured vehicle-compatibility engine**: every part is linked
to the exact vehicle variants it fits (Make → Model → Generation → Variant), so
customers only see parts that fit their car.

The application has three areas in one codebase:

| Area | URL | Who uses it |
|---|---|---|
| Customer marketplace | `/` | Buyers: search, select vehicle, cart, checkout |
| Seller portal | `/seller` | Dismantlers and parts sellers: products, stock, orders |
| Admin dashboard | `/admin` | Platform team: sellers, vehicles, orders, moderation |

> **Brand:** the logo is an SVG recreation of the client logo in
> `src/components/layout/logo.tsx` (original file: `public/brand/autospares24-logo-original.png`).
> Brand colours: navy `#0b1a2e` (`ink-900`) and red `#d7261e` (`accent-600`), defined in `src/app/globals.css`.

---

## Table of contents

1. [Tech stack](#1-tech-stack)
2. [Prerequisites](#2-prerequisites)
3. [Quick start](#3-quick-start)
4. [Daily workflow](#4-daily-workflow)
5. [npm scripts](#5-npm-scripts)
6. [Environment variables](#6-environment-variables)
7. [Project structure](#7-project-structure)
8. [Architecture](#8-architecture)
9. [Database and the compatibility model](#9-database-and-the-compatibility-model)
10. [Pages and API routes](#10-pages-and-api-routes)
11. [Coding conventions](#11-coding-conventions)
12. [Current status](#12-current-status)
13. [Roadmap](#13-roadmap)
14. [Troubleshooting](#14-troubleshooting)
15. [Git workflow](#15-git-workflow)

---

## 1. Tech stack

| Layer | Technology | Used for |
|---|---|---|
| Framework | **Next.js 16** (App Router) | Pages, server rendering, API route handlers, server actions |
| Language | **TypeScript** (strict) | Type safety across UI, API and database |
| Auth | **bcryptjs** + **jose** | Password hashing, signed session cookies |
| UI | **React 19** + **Tailwind CSS 4** | Components and design system |
| Icons | lucide-react | All icons |
| Database | **PostgreSQL 16** | All marketplace data |
| ORM | **Prisma 6** | Schema, migrations, typed queries |
| Validation | **Zod 4** | Every API request body and form |
| Local DB | Docker / Docker Compose | Runs PostgreSQL on your machine |

> **Next.js 16 note:** this version differs from older tutorials — for example,
> `middleware.ts` is now `proxy.ts`, and `params` / `searchParams` / `cookies()` are
> async. Bundled docs are in `node_modules/next/dist/docs/` — check them before
> copying patterns from the internet.

---

## 2. Prerequisites

Install these once:

| Tool | Version | Check |
|---|---|---|
| Node.js | 20 LTS or newer | `node -v` |
| npm | comes with Node | `npm -v` |
| Git | any recent | `git --version` |
| Docker Desktop | any recent | `docker -v` |
| VS Code (recommended) | — | — |

Recommended VS Code extensions: **Prisma**, **Tailwind CSS IntelliSense**, **ESLint**, **Prettier**.

You do **not** need to install PostgreSQL — Docker downloads and runs it.

---

## 3. Quick start

First-time setup on a new machine:

```bash
# 1. Get the code
git clone <repository-url> autospares24
cd autospares24

# 2. Install packages
npm install

# 3. Create your local environment file
copy .env.example .env          # Windows
# cp .env.example .env          # macOS / Linux

# 4. Start PostgreSQL (Docker Desktop must show "Engine running")
npm run db:up

# 5. Create the database tables
npm run db:migrate

# 6. Load demo data (vehicles, categories, sellers, parts, demo logins)
npm run db:seed

# 7. Start the website
npm run dev
```

Open **http://localhost:3000**.

**Try the core flow:** on the home page pick **BMW → 3 Series → F30 → 320d** →
*Find compatible parts* → open a part → *Add to cart* → *Checkout* (sign in as the demo customer) →
*Place order* → *Pay (test payment)*. Then sign in as the seller to process and ship it — see
[Checkout & orders](#checkout--orders) below.

### Demo logins (created by `npm run db:seed`)

| Role | Email | Password | Lands on |
|---|---|---|---|
| Admin | `admin@autospares24.com` | `Admin12345` | `/admin` |
| Seller | `seller@autospares24.com` | `Seller12345` | `/seller` |
| Customer | `customer@autospares24.com` | `Customer12345` | `/account` |

> These are for local development only. Change or delete them before going live.

> If `npm install` shows audit warnings, **do not** run `npm audit fix --force` —
> it can upgrade packages to breaking versions.

---

## 4. Daily workflow

```bash
# 1. Open Docker Desktop and wait for "Engine running"
npm run db:up        # start PostgreSQL
npm run dev          # start the website → http://localhost:3000

# Optional, in a second terminal:
npm run db:studio    # database viewer → http://localhost:5555
```

To stop: press `Ctrl + C` in the terminal running `npm run dev`.
To stop PostgreSQL: `docker compose down` (your data is kept in a Docker volume).

---

## 5. npm scripts

| Script | What it does |
|---|---|
| `npm install` | Install packages (also runs `prisma generate` automatically) |
| `npm run dev` | Start the development server on port 3000 |
| `npm run build` | Production build (also runs the TypeScript check) |
| `npm run start` | Run the production build |
| `npm run typecheck` | TypeScript check without building |
| `npm run db:up` | Start PostgreSQL in Docker (`docker compose up -d`) |
| `npm run db:migrate` | Create / apply database migrations (`prisma migrate dev`) |
| `npm run db:seed` | Insert demo data (`prisma/seed.ts`) |
| `npm run db:studio` | Open Prisma Studio to browse and edit data |

Other useful commands:

```bash
docker compose down              # stop PostgreSQL (keeps data)
docker compose down -v           # stop and DELETE all database data
npx prisma migrate reset         # drop the database, re-run all migrations and the seed
npx prisma generate              # regenerate the Prisma client after editing the schema
```

---

## 6. Environment variables

Defined in `.env` (copy from `.env.example`). **Never commit `.env`.**

| Variable | Required | Example | Purpose |
|---|---|---|---|
| `DATABASE_URL` | Yes | `postgresql://autospares24:autospares24@localhost:5432/autospares24` | PostgreSQL connection |
| `SESSION_SECRET` | Yes in production | 64 random hex characters | Signs login session cookies. Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `NEXT_PUBLIC_SITE_URL` | No | `http://localhost:3000` | Public site URL for metadata |
| `PAYMENT_PROVIDER` | No | `demo` | `demo` until a gateway is connected: orders are saved and a *test payment* button confirms them |
| `ALLOW_DEMO_PAYMENTS` | No | `false` | Test payments are always off in production; set `true` only on a staging site |

Planned for later stages (commented out in `.env.example`): payment gateway keys, object-storage keys.

Rules:
- Secrets are only read on the server (`src/server/**`).
- Only variables prefixed `NEXT_PUBLIC_` reach the browser — **never** give a secret that prefix.

---

## 7. Project structure

```
autospares24/
├── prisma/
│   ├── schema.prisma          # All database models (25 + WebhookEvent)
│   ├── migrations/            # Generated SQL migrations — commit these
│   └── seed.ts                # Loads demo data from src/data into PostgreSQL
├── public/                    # Static files
├── src/
│   ├── app/                   # Routes (Next.js App Router)
│   │   ├── (shop)/            # Customer pages — share header, vehicle bar, footer
│   │   │   ├── page.tsx       #   Home
│   │   │   ├── parts/         #   Search/listing + [slug] product page
│   │   │   ├── cart/          #   Cart
│   │   │   ├── checkout/      #   Multi-step checkout
│   │   │   ├── wishlist/      #   Saved parts
│   │   │   ├── help/[slug]/   #   Info pages (delivery, returns, FAQ…)
│   │   │   └── sell/          #   "Sell your parts" landing page
│   │   ├── (shop)/account/    #   My account (signed-in users)
│   │   ├── (auth)/            # Login / register (own layout, no shop header)
│   │   ├── seller/            # Seller portal (dashboard layout)
│   │   ├── admin/             # Admin dashboard (dashboard layout)
│   │   ├── api/               # REST route handlers (see section 10)
│   │   ├── fonts/             # Self-hosted Fira Sans (OFL licence)
│   │   ├── layout.tsx         # Root layout
│   │   └── globals.css        # Tailwind + design tokens (@theme)
│   ├── components/
│   │   ├── ui/                # Design system: Button, Badge, Field, Alert
│   │   ├── layout/            # Header, footer, search box, logo, auth forms
│   │   ├── vehicle/           # VehicleSelector, VehicleBar
│   │   ├── product/           # Cards, rows, gallery, compatibility badge
│   │   ├── parts/             # Filter form, part-request form
│   │   ├── cart/              # Cart/wishlist store, quote hook, order summary
│   │   ├── orders/            # Order detail, progress bar, status tabs, order action buttons
│   │   └── dashboard/         # Seller/admin shell, tables, stat cards
│   ├── proxy.ts               # Early redirect for /account, /seller, /admin (Next 16 "middleware")
│   ├── server/                # Server-only code (never sent to the browser)
│   │   ├── db.ts              # Shared Prisma client
│   │   ├── auth/              # Sessions, getCurrentUser, requireRole, rate limiting
│   │   ├── catalog.ts         # Data-access layer for the catalogue
│   │   ├── pricing.ts         # Server-side cart pricing
│   │   ├── orders.ts          # Checkout transaction, stock reservation, payment confirm, fulfilment
│   │   ├── current-vehicle.ts # Reads the selected vehicle from the cookie
│   │   ├── dashboard.ts       # Seller/admin dashboard queries
│   │   └── actions/           # Server actions: auth, admin, products, orders, vehicle
│   ├── data/                  # Seed source data + info-page text
│   └── lib/                   # Shared helpers: utils, money, validation (Zod), order statuses
├── docker-compose.yml         # Local PostgreSQL
├── .env.example               # Environment template
└── package.json
```

**Where do I put new code?**

| You are adding… | Put it in… |
|---|---|
| A new customer page | `src/app/(shop)/<route>/page.tsx` |
| A reusable UI element | `src/components/ui/` |
| A database query | a function in `src/server/` (never query Prisma from components directly) |
| A form or API input rule | a Zod schema in `src/lib/validation.ts` |
| An API endpoint | `src/app/api/<area>/route.ts` |
| A database table or column | `prisma/schema.prisma`, then `npm run db:migrate` |

---

## 8. Architecture

```
 Browser (customer / seller / admin)
        │
        ▼
 Next.js App Router
   ├── Server Components (pages)      ─┐
   ├── Route Handlers  (/api/*)        ├──► src/server/*  (business rules)
   └── Server Actions  (forms)        ─┘          │
                                                  ▼
                                           Prisma ORM
                                                  │
                                                  ▼
                                           PostgreSQL
```

Key principles:

1. **One data-access layer.** Pages and API routes call functions in
   `src/server/catalog.ts` (and other `src/server/*` files). Components never
   import Prisma directly. This keeps queries, filters and visibility rules in one place.
2. **Server decides prices and stock.** The cart in the browser stores only
   product IDs and quantities. `POST /api/cart/quote` recalculates prices, stock,
   delivery, service fee and VAT on the server every time (`src/server/pricing.ts`).
3. **Validate everything.** Every API body is parsed with a Zod schema from
   `src/lib/validation.ts` before use.
4. **Server-only code is enforced.** Files in `src/server/` start with
   `import "server-only"`, so the build fails if one is imported into browser code.
5. **Visibility rule.** Customers only see products with `status = ACTIVE`
   from sellers with `status = APPROVED`.
6. **Pages render per request.** The root layout calls `connection()`, so every
   page reads live data from PostgreSQL (and `next build` does not need a database).

### Authentication & roles

- **Passwords** are hashed with bcrypt (12 rounds) — never stored in plain text.
- **Sessions** are signed JWT cookies (`as24_session`, httpOnly, sameSite=lax, 7 days) using `jose`
  (`src/lib/session-token.ts`). They hold only the user id and role.
- **`getCurrentUser()`** (`src/server/auth/session.ts`) verifies the cookie **and re-reads the user
  from PostgreSQL** on every request, so role changes take effect immediately.
- **Three layers of protection:**
  1. `src/proxy.ts` — early redirect to `/login` for `/account`, `/seller`, `/admin`.
  2. Layouts/pages — `requireUser()`, `requireRole(["ADMIN"])`, `requireSeller()`.
  3. Server actions / API routes — `assertRole([...])` before any change.
- **Sellers only see their own data:** seller queries use `seller.id` from the session, never from the request.
- **New business accounts** are created as `SELLER` with status `PENDING`; an admin approves them at
  `/admin/sellers`. Products of non-approved sellers are hidden from customers.
- **Login rate limit:** 5 attempts per email + IP per 15 minutes (in-memory; use Redis when scaling out).
- **Audit log:** registrations and seller decisions are written to `AuditLog` (`/admin/audit-logs`).

### Checkout & orders

All order logic is in `src/server/orders.ts`.

```
Cart (browser) ──POST /api/checkout──► placeOrders()  — one database transaction:
                                         1. re-check prices (must match the cart)
                                         2. reserve stock: reserved += qty  (only if quantity − reserved ≥ qty)
                                         3. create 1 Payment (PENDING)
                                         4. create 1 Order per seller (PENDING_PAYMENT, prices frozen in OrderItem)
                          payment ──► confirmPayment()  — stock taken (quantity −= qty, reserved −= qty),
                                         orders → PAYMENT_CONFIRMED, payment → SUCCEEDED
        no payment in 30 min / cancel ──► cancelPayment()   — reservation released, orders → CANCELLED
                           seller ──► advanceOrder()    — PROCESSING → SHIPPED (carrier + tracking) → DELIVERED
```

- **Sign-in required.** Orders belong to an account (history, tracking, returns). The cart stays in the browser while the customer signs in.
- **Idempotent.** The checkout page sends a random `idempotencyKey`; sending it again (double click, retry) returns the same orders.
- **No overselling.** Stock is reserved with a conditional SQL update, so two buyers can't both get the last unit.
- **Race-safe status changes.** Every change uses `WHERE status = <expected>` — e.g. a late payment can't revive an expired order.
- **Service fee** is split across the sellers' orders in proportion to their subtotals; delivery is charged per seller. VAT is included in prices.
- **Expiry.** Unpaid orders are released after `PAYMENT_WINDOW_MINUTES` (30, `src/lib/orders.ts`). `releaseExpiredOrders()` runs on checkout and when order lists open; in production also call it from a scheduled job.
- **Test payment.** Until a gateway is connected, `POST /api/payments/demo` calls `confirmPayment()` — the same function the signed payment webhook will call in the payments stage. Disabled in production.
- **Seller stock.** A seller can't set stock below the units reserved in unpaid orders. Customers see *available* stock (`quantity − reserved`).
- **Audit log.** `order.create`, `payment.succeeded`, `order.processing / shipped / delivered`, `order.cancelled.*` are written to `AuditLog` and shown on the admin order page.

**Test the order flow** (after `npm run db:seed`; keep each role in its own browser window / Incognito):

1. Signed out, add a part to the cart → *Checkout* → you are asked to sign in. Sign in as `customer@autospares24.com` → back on checkout, name and email are pre-filled.
2. Add parts from **two sellers**, fill the address → *Place order* → two order numbers, one payment, status *Waiting for payment*.
3. Click *Pay (test payment)* → *Payment received*. On **My account → My orders** both orders show **Paid**.
4. Sign in as `seller@autospares24.com` → **Orders** → open the new order → *Start processing* → *Mark as shipped* (empty carrier/tracking shows errors) → *Mark as delivered*.
5. As the customer, open the order: progress bar is complete and the carrier + tracking number are shown.
6. Place another order but don't pay → open it → *Cancel order* → **Cancelled**, stock is back.
7. Sign in as admin → **Orders** → search by order number or store, filter by status → open an order to see its payment and history.
8. A part with stock 1: the second buyer gets "no longer available"; a seller can't buy their own parts.

### Product photos (storage)

- Sellers upload photos in the product form; the **Server Action** `saveProduct` (`src/server/actions/products.ts`)
  checks each file's real content (magic bytes: JPG, PNG, WebP), max 5 MB, max 12 per product.
- Files go through the storage interface in `src/server/storage/index.ts`:
  - **Now (development):** saved to `./storage/uploads/products/<sellerId>/<uuid>.<ext>` (git-ignored) and served by
    `src/app/uploads/[...path]/route.ts` at `/uploads/...`.
  - **Production:** implement `put` / `remove` for Cloudflare R2 or AWS S3 and return the CDN URL — nothing else changes.
- PostgreSQL stores only `url`, `storageKey`, `position` and `isPrimary` in `ProductImage`.
- Removed photos are deleted from storage only after the database update succeeds; failed saves clean up new uploads.
- Server Action body limit is raised to 64 MB in `next.config.ts` for photo uploads.

### Seller product rules

- The seller id always comes from the session — a seller can only edit, hide or delete their own products.
- Compatibility is saved as `ProductVehicleCompatibility` rows; the first vehicle is the “Removed from” reference.
- Products that were ever ordered are **archived**, not deleted, so order history stays intact.
- New products are `ACTIVE`, but customers only see them when the seller is `APPROVED`.

### The selected vehicle

- The `VehicleSelector` component loads options step by step from `/api/vehicles/*`.
- On submit, the server action `selectVehicle()` stores the variant ID in an
  httpOnly cookie (`gb_vehicle`) and redirects to `/parts`.
- Server pages read it with `getCurrentVehicle()` and pass `variantId` to `searchProducts()`.
- The `VehicleBar` shows "Your vehicle: …" on every customer page with *Change* / *Clear*.

---

## 9. Database and the compatibility model

The full schema is in `prisma/schema.prisma`. Models are grouped into four domains:

| Domain | Models |
|---|---|
| Identity & access | User, Role (enum), Seller, SellerProfile, Address |
| Vehicle catalogue | VehicleMake, VehicleModel, VehicleGeneration, VehicleVariant, ProductVehicleCompatibility |
| Product catalogue | Category, Product, ProductImage, Inventory, Review |
| Commerce & ops | Cart, CartItem, Wishlist, WishlistItem, Order, OrderItem, Payment, Shipment, Return, AuditLog, WebhookEvent |

### Vehicle compatibility (the core feature)

```
VehicleMake (BMW)
  └── VehicleModel (3 Series)
        └── VehicleGeneration (F30, 2012–2019)
              └── VehicleVariant (320d, B47D20, 140 kW, diesel)
                        ▲
                        │ many-to-many
                        ▼
          ProductVehicleCompatibility (productId, variantId)
                        ▲
                        │
                     Product (Turbocharger A)
```

- Compatibility is **always stored at variant level** — never as free text.
- Vehicle data is **never copied into products**; products only reference variant IDs.
- Composite primary key `(productId, variantId)` prevents duplicates; the index
  `(variantId, productId)` makes "parts for my car" fast.

The core query (`searchProducts` in `src/server/catalog.ts`):

```ts
prisma.product.findMany({
  where: {
    status: "ACTIVE",
    seller: { status: "APPROVED" },
    compatibilities: { some: { variantId } },   // ← compatibility filter
  },
  orderBy: { priceCents: "asc" },
  skip: (page - 1) * 20,
  take: 20,
});
```

### Data rules

- **Money is stored as integer cents** (`priceCents`), never as floats.
- **Orders freeze prices** — `OrderItem` copies title, part number and unit price at purchase time.
- **One order per seller** — a checkout with two sellers creates two orders linked to one `Payment`.
- **Images are not stored in the database** — only URL / storage key / position / primary flag in `ProductImage`.
- `partNumberNormalized` stores part numbers without spaces/dashes for searching.

### Changing the schema

```bash
# 1. Edit prisma/schema.prisma
# 2. Create and apply a migration with a descriptive name
npx prisma migrate dev --name add_product_weight
# 3. Commit both schema.prisma and the new folder in prisma/migrations/
```

### Demo data

`npm run db:seed` loads the deterministic demo catalogue from `src/data/`:
32 makes, 77 variants, 36 categories, 7 fictional sellers (5 approved, 2 pending)
and 199 products with compatibility links. Products of pending sellers are hidden
from customers by design. It also creates 3 past orders (paid, shipped, delivered) for the
demo customer from Northline Auto Recycling, so the order screens are not empty.

---

## 10. Pages and API routes

### Pages

| Route | Description |
|---|---|
| `/` | Home: hero vehicle selector, popular vehicles, makes A–Z, categories, recent parts, trust section |
| `/parts` | Search & listing: text / part-number / OEM search, category tree, filters, sorting, pagination |
| `/parts/[slug]` | Product: gallery, fit indicator, compatible vehicles, specs, donor vehicle, seller |
| `/cart` | Cart grouped by seller, server-calculated totals |
| `/checkout` | Address → Delivery → Review → Place order → Pay (signed-in users) |
| `/wishlist` | Saved parts |
| `/login`, `/register` | Sign in / create account (private buyer or business seller) |
| `/account` | My account (any signed-in user) with the latest orders |
| `/account/orders`, `/account/orders/[number]` | Order history; order detail with progress, tracking, pay / cancel unpaid order |
| `/help/[slug]` | about, contacts, delivery, payment, returns-warranty, faq, terms, privacy |
| `/sell` | Seller landing page |
| `/seller`, `/seller/products`, `/seller/products/new`, `/seller/products/[id]/edit` | Seller portal (SELLER only) |
| `/seller/orders`, `/seller/orders/[id]` | Seller orders with status filter; fulfilment: process → ship (tracking) → delivered |
| `/uploads/...` | Serves locally stored product photos |
| `/admin`, `/admin/sellers`, `/admin/vehicles`, `/admin/audit-logs` | Admin dashboard (ADMIN only) |
| `/admin/orders`, `/admin/orders/[id]` | All orders with search + status filter; detail with payment, history, cancel unpaid |

### API

All responses are JSON. Errors use one shape: `{ "error": { "code", "message", "fields?" } }`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/vehicles/makes` | Makes that have models |
| GET | `/api/vehicles/models?makeId=` | Models of a make |
| GET | `/api/vehicles/generations?modelId=` | Generations of a model |
| GET | `/api/vehicles/variants?generationId=` | Variants of a generation |
| GET | `/api/search/suggest?q=` | Header search suggestions |
| GET | `/api/products?ids=a,b` | Products by ID (wishlist) |
| POST | `/api/cart/quote` | `{ items: [{productId, qty}], delivery? }` → server-priced cart |
| POST | `/api/checkout` | Sign-in required. Creates the orders (reserves stock, one order per seller). Same idempotency key → same result |
| POST | `/api/payments/demo` | `{ paymentId }` → test payment for your own order (development only; replaced by the gateway webhook) |
| POST | `/api/part-requests` | "Can't find your part" request (demo mode) |

---

## 11. Coding conventions

- **TypeScript strict** — no `any`; run `npm run typecheck` before committing.
- **Server vs client:** components are Server Components by default. Add
  `"use client"` only when you need state, effects or browser events.
- **Data access:** only through `src/server/*` functions. Return plain domain types
  from `src/data/types.ts`, not raw Prisma objects.
- **Validation:** Zod schemas in `src/lib/validation.ts`, shared by forms and APIs.
- **Money:** integer cents everywhere; format only for display with `formatPrice()` (`src/lib/money.ts`).
- **Styling:** Tailwind utility classes with the design tokens in `globals.css`
  (`ink-*` neutrals, `accent-*` brand orange, `ok-*`, `info-*`, `warn-*`, `danger-*`).
  Reuse `components/ui` instead of restyling buttons and inputs.
- **No fake buttons:** if a feature isn't connected yet, show a clear notice
  (see `Alert`) or a disabled "soon" state — never a button that silently does nothing.
- **Naming:** files `kebab-case.tsx`, components `PascalCase`, functions `camelCase`.
- **Accessibility:** use labels for every input, `aria-label` for icon-only buttons,
  and keep visible focus styles.
- **Responsive:** design mobile-first and check every page at 360 px, 768 px and 1440 px.
  Phones get a slide-in menu (`mobile-menu.tsx`), a filter drawer (`filters-panel.tsx`) and a
  sticky add-to-cart bar on product pages; avoid fixed widths that cause horizontal scrolling.

---

## 12. Current status

| Feature | Status |
|---|---|
| Vehicle database, selector, compatibility filtering | ✅ PostgreSQL |
| Search, filters, sorting, pagination | ✅ PostgreSQL |
| Product page | ✅ PostgreSQL |
| Cart pricing (server-side) | ✅ PostgreSQL |
| Cart & wishlist storage | 🟡 Browser localStorage (moves to DB for signed-in users) |
| Checkout | ✅ PostgreSQL — stock reserved in a transaction, one order per seller, frozen prices, idempotent |
| Login / register / logout | ✅ PostgreSQL, bcrypt, signed session cookie |
| Roles & protected areas | ✅ CUSTOMER / SELLER / ADMIN, proxy + server-side checks |
| My account | ✅ Profile, vehicle, order history and order detail (pay / cancel unpaid) |
| Seller products | ✅ Create, edit, hide/show, delete — with photos and compatible vehicles; owner-only |
| Product photos | ✅ Uploaded, validated (JPG/PNG/WebP ≤ 5 MB, max 12), stored locally in `storage/uploads` — switch to R2/S3 for production |
| Seller orders | ✅ Real orders; process → ship with tracking → delivered (audit-logged) |
| Admin dashboard | ✅ Seller approve/reject/suspend + audit log; real counts, revenue and orders (search, filter, cancel unpaid) |
| Payments | 🟡 Test payment only (`PAYMENT_PROVIDER=demo`). Real gateway needs the Stripe/Razorpay account |
| Returns, reviews | ⏳ Tables exist; screens not built yet |

---

## 13. Roadmap

| # | Stage | Main work |
|---|---|---|
| 1 | ~~Connect PostgreSQL~~ | ✅ Done |
| 2 | ~~Login & roles~~ | ✅ Done |
| 3 | Real checkout | ✅ Orders, reservation, idempotency, order history, seller fulfilment. Remaining: returns, reviews, cart saved to DB for signed-in users, order e-mails |
| 4 | Seller portal | ✅ Products + photos + compatibility saved. Remaining: R2/S3 storage adapter, inventory screen, store profile, fulfilment status |
| 5 | Admin | Seller approval, categories, vehicles + CSV import, returns, review moderation, audit log |
| 6 | Payments | Stripe or Razorpay: create the gateway payment in `placeOrders`, call `confirmPayment()` from the signed webhook (store event ids in `WebhookEvent`), scheduled `releaseExpiredOrders()` |
| 7 | Launch | E2E tests (Playwright), security review, Vercel + managed PostgreSQL, monitoring |

**Phase 2 (after MVP):** VIN lookup, advanced search engine, automated seller payouts,
recommendations, carrier integrations, multi-country / multi-currency, advanced analytics.

---

## 14. Troubleshooting

| Problem | Fix |
|---|---|
| `Can't reach database server at localhost:5432` | Open Docker Desktop, wait for "Engine running", run `npm run db:up` |
| Docker shows "Resource Saver mode" | Normal — it wakes up when you run `npm run db:up` |
| `port 5432 is already allocated` | Another PostgreSQL is running. Stop it, or change the port in `docker-compose.yml` **and** `DATABASE_URL` |
| `P1000 Authentication failed` | Check `DATABASE_URL` in `.env` matches `docker-compose.yml` |
| `@prisma/client did not initialize yet` | Run `npx prisma generate` |
| Site shows no parts | Run `npm run db:seed`; check the Product table in Prisma Studio |
| Photo upload fails with “Body exceeded” | Photos must be ≤ 5 MB each; total upload ≤ 64 MB |
| Uploaded photos missing after moving the project | Copy the `storage/` folder too (it is not in Git) |
| Can't log in with demo accounts | Run `npm run db:seed` again (it sets the demo passwords) |
| Checkout says "Some items changed in price or stock" | Another order reserved the last unit, or the seller changed the price — open the cart to see the updated lines |
| "Pay (test payment)" button missing | `PAYMENT_PROVIDER` is set to something other than `demo`, or the site runs in production mode |
| Redirected to `/login` from `/seller` or `/admin` | Sign in with an account that has that role |
| Changed `schema.prisma` but types are wrong | Run `npm run db:migrate` (it also regenerates the client) |
| `Port 3000 is in use` | Use the URL shown in the terminal (e.g. `:3001`) or stop the other process |
| Warning: `package.json#prisma is deprecated` | Harmless for Prisma 6 |
| `npm audit` warnings | Don't run `npm audit fix --force`; review with `npm audit` |

---

## 15. Git workflow

```bash
git checkout -b feature/short-description   # one branch per feature
# ...work...
npm run typecheck                           # must pass
git add .
git commit -m "Add seller product image upload"
git push -u origin feature/short-description
# open a pull request into main
```

- Commit `prisma/migrations/` together with schema changes.
- Never commit `.env`, `node_modules/` or `.next/` (already in `.gitignore`).
- Keep commits small and messages descriptive.
"# autospares24" 
