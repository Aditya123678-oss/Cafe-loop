# CafeLoop

**The operating system for modern cafes.** CafeLoop is a multi-tenant SaaS that gives every cafe its own
workspace: a branded QR digital menu, table ordering with real-time updates, an automated loyalty programme,
customer management, twenty art-directed themes and analytics built from real order data.

> **Status: Phase 2 code complete — hosted Supabase verification pending.** Phase 1 (frontend
> foundation, auth screens, role guards, design system, 20-theme catalog) is complete. Phase 2 adds the
> full PostgreSQL backend: 7 idempotent migrations, 13 tables, strict multi-tenant RLS, auth trigger,
> `create_cafe` RPC, `cafe-assets` storage policies, the 20-theme seed and typed database types —
> verified locally by 173 PostgreSQL assertions (`npm run verify:db`). Run the SQL in your Supabase
> project via the [supabase/README.md](supabase/README.md) runbook, then hosted end-to-end verification
> unlocks Phase 3. The full sequence is in [docs/ROADMAP.md](docs/ROADMAP.md).

---

## Quick start

Requirements: **Node.js 20.19+** (developed on Node 24) and npm.

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase values (see below)
# First time on a Supabase project: run supabase/migrations/0001…0007 in order
# in the SQL Editor — see supabase/README.md
npm run dev                  # http://localhost:5173
```

Without Supabase credentials the app still runs: the landing page, legal pages and 404 are fully browsable,
while auth and dashboard routes show a clear **"Connect your Supabase project"** guide instead of failing.

### Environment variables

Only three variables are needed, all safe for the browser:

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Your Supabase project URL (`https://<ref>.supabase.co`) |
| `VITE_SUPABASE_ANON_KEY` | Public anon/publishable key — access is governed by Row Level Security |
| `VITE_APP_URL` | Public origin used for QR links and auth redirects (e.g. `http://localhost:5173`) |

**Never** put a `service_role` key in any `VITE_` variable. It bypasses RLS and must only live server-side.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | Type-check (`tsc -b`) and production build |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | TypeScript project check |
| `npm run lint` | ESLint (flat config, TS + React Hooks rules) |
| `npm run verify:db` | Offline PostgreSQL (PGlite) regression suite — applies all migrations twice and runs 173 schema/RLS/RPC/storage assertions (no Supabase project needed) |
| `npm run seed:themes` | Regenerates `supabase/migrations/0007_seed_themes.sql` from `src/features/themes/themes.ts` |

---

## What exists today (Phases 1–2)

- **Marketing site** (`/`) — hero with a live theme-rendered phone preview, feature bento grid, how-it-works,
  an interactive **20-theme gallery** with category filters and a live preview phone, pricing (3 plans), CTA, footer.
  Fully responsive; verified at 1440 px and 390 px.
- **Authentication screens** — `/login`, `/signup` (Cafe owner / Guest intent), `/forgot-password`,
  `/reset-password`. Built with React Hook Form + Zod, inline validation, friendly Supabase error messages,
  email-confirmation and expired-link states. Wired to Supabase Auth.
- **Role-based routing** — `RequireAuth` guards for `/app` (cafe_owner, staff), `/admin` (super_admin),
  `/account` (customer) and `/onboarding`. Unauthenticated visitors are sent to `/login` with a return path;
  signed-in users hitting the wrong area are redirected to their own home.
- **Theme engine foundation** — 20 complete theme presets (`src/features/themes/themes.ts`) with palettes,
  font pairings, radii, surfaces and heading treatments; exported as scoped CSS custom properties.
- **Design system** — hand-built shadcn/ui-compatible primitives on Radix + Tailwind CSS v4 with CafeLoop's
  own tokens (espresso ink, crema paper, ember accent), dark-mode tokens, toasts (sonner) and error boundary.
- **Supabase layer** — typed-ready client, env validation with placeholder detection, error translator,
  auth provider (session restore, profile + role loading, sign-in/up/out, password reset).
- **Tooling** — Vite 7, TypeScript 5.9 strict, ESLint 10, route-level code splitting + vendor chunking,
  legal pages (`/terms`, `/privacy`), 404 page, accessible skip link.

### Database & security (Phase 2 — delivered; hosted run pending)

- **Migrations** — 7 idempotent SQL files in `supabase/migrations/`: enums → 13 core tables
  (`themes, profiles, cafes, cafe_members, categories, products, customers, loyalty_settings,
  loyalty_rewards, orders, order_items, loyalty_transactions, subscriptions`) → helpers, sign-up
  trigger and guards → RLS policies → `create_cafe` RPC → `cafe-assets` Storage bucket and folder
  policies → 20-theme seed.
- **Strict multi-tenant security** — RLS on every table, minimal grants for `anon`/`authenticated`,
  RPC-only writes to orders/order items/loyalty ledger, column-limited profile updates, SQL-only role
  promotion, `SECURITY DEFINER` helpers with pinned `search_path`, cross-tenant validation triggers.
- **Typed client** — `src/types/database.ts` mirrors the schema; `src/lib/supabase.ts` is
  `SupabaseClient<Database>`.
- **Local verification** — `npm run verify:db` (PGlite) passes 173 assertions, including the SQL Editor
  check script `supabase/checks/verify_phase2.sql` (21/21 PASS). Hosted end-to-end verification is the
  remaining Phase 2 step — see [supabase/README.md](supabase/README.md) and
  [docs/PHASE_2_SUPABASE.md](docs/PHASE_2_SUPABASE.md) §6.

### Honest placeholders

`/onboarding`, `/app`, `/admin`, `/account` and `/cafe/:slug` render clearly labelled scaffold pages for
phases 3, 4, 12, 9 and 6 respectively. They verify the auth/role pipeline end-to-end and will be replaced by
real features — they do not fake functionality. The `create_cafe` RPC behind `/onboarding` is live in
the database; wiring the onboarding wizard to it is the first task of Phase 3.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | React 19, TypeScript 5.9, Vite 7, Tailwind CSS v4, shadcn-style Radix primitives, Lucide icons |
| Forms & validation | React Hook Form 7, Zod 4 (`@hookform/resolvers`) |
| Data | Supabase (PostgreSQL, Auth, Storage, Realtime, RLS) via `@supabase/supabase-js` v2 |
| Server state | TanStack Query 5 |
| Charts & QR | Recharts 3, `qrcode` |
| Routing | React Router 7 (data router, lazy routes) |
| Notifications | Sonner |

---

## Project structure

```
.
├─ docs/
│  ├─ ARCHITECTURE.md        System design, data model, tenancy & RLS
│  ├─ ROADMAP.md             The 13 delivery phases and their status
│  └─ PHASE_2_SUPABASE.md    Delivered Phase 2 schema, security model & verification
├─ public/                   Static assets (favicon)
├─ scripts/
│  ├─ verify-db.mjs          PGlite regression suite (npm run verify:db)
│  └─ generate-theme-seed.mjs  Regenerates 0007_seed_themes.sql (npm run seed:themes)
├─ supabase/
│  ├─ README.md              Runbook: apply the migrations via Supabase SQL Editor
│  ├─ migrations/            0001…0007 idempotent SQL migrations
│  ├─ checks/                verify_phase2.sql (21 PASS/FAIL checks)
│  └─ local/                 Local-only PGlite bootstrap stubs (never run on Supabase)
├─ src/
│  ├─ app/                   App root (providers, error boundary) and router
│  ├─ components/
│  │  ├─ brand/              Logo
│  │  ├─ system/             SetupRequired, FullPageLoader, WorkspaceScaffold
│  │  └─ ui/                 shadcn-style primitives (button, dialog, select, …)
│  ├─ features/
│  │  ├─ account/            Guest (customer) portal — scaffold
│  │  ├─ admin/              Super admin console — scaffold
│  │  ├─ auth/               AuthProvider, guards, schemas, auth pages
│  │  ├─ dashboard/          Cafe owner workspace — scaffold
│  │  ├─ landing/            Marketing site + themeable phone preview
│  │  ├─ legal/              Terms & privacy
│  │  ├─ onboarding/         Cafe setup — scaffold
│  │  ├─ public-menu/        Public QR menu — scaffold
│  │  └─ themes/             20 theme presets + token helpers
│  ├─ lib/                   env, supabase client, utils, plan catalog
│  ├─ pages/                 NotFoundPage
│  ├─ types/                 Domain types + database.ts (column-accurate schema types)
│  ├─ index.css              Design tokens & base styles
│  └─ main.tsx               Entry point
├─ .env.example
├─ components.json           shadcn CLI config (new-york, stone, CSS variables)
├─ eslint.config.js
├─ vite.config.ts
└─ package.json
```

---

## Security posture (from day one)

- Only the Supabase **anon** key is exposed; RLS is the authority for every read and write.
- `profiles.role` is never trusted from client metadata — sign-up only sends a `requested_role` hint
  (`cafe_owner` | `customer`) that a database trigger validates; `super_admin` is granted manually in SQL.
- Route guards are UX. Every table and RPC in Phase 2 is protected by tenant-scoped RLS policies and
  `SECURITY DEFINER` functions that resolve the cafe from the slug/ID server-side.
- Prices, totals and cafe IDs will never be trusted from the client: order placement computes everything
  from database rows inside a transaction.
- `.env*` files are git-ignored; error messages are translated to safe, human-friendly text.

---

## Next step — finish Phase 2 on your Supabase project

1. Follow [supabase/README.md](supabase/README.md): check Auth settings, run
   `supabase/migrations/0001` → `0007` in the SQL Editor, then run
   `supabase/checks/verify_phase2.sql` and confirm 21/21 `PASS`.
2. Put `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local` and restart `npm run dev`.
3. I will run the hosted end-to-end checks in
   [docs/PHASE_2_SUPABASE.md §6.3](docs/PHASE_2_SUPABASE.md#63-hosted-end-to-end-tests--run-together-once-envlocal-is-live)
   (owner/guest sign-up, forged-role attempt, SQL-promoted admin, password reset, negative cross-tenant
   REST calls, `create_cafe` via RPC, storage folder isolation).
4. Once those pass, Phase 3 starts: the onboarding wizard wired to `create_cafe`, workspace context and
   cafe settings.
