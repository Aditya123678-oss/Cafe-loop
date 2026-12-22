# CafeLoop — Delivery Roadmap

Each phase ends with verified functionality (typecheck, lint, production build and a click-through of the
new feature) and a summary before moving on.

| Phase | Scope | Status |
| --- | --- | --- |
| **1** | Project setup, dependencies, architecture, frontend foundation (design system, landing site, theme catalog, auth UI shell, routing, Supabase client layer) | ✅ **Complete** |
| **2** | Supabase setup, database schema + migrations, RLS policies, auth trigger, roles, seed data, generated DB types, auth end-to-end | 🟡 **Delivered locally (173 checks) — hosted Supabase run + verification pending** |
| **3** | Multi-tenant cafe workspace: onboarding wizard, `create_cafe` RPC, cafe settings, slug + public URL, workspace context | ⏳ |
| **4** | Cafe owner dashboard: sidebar shell, overview (today’s sales, orders, AOV, customers, returning, popular products, recent orders, sales chart) | ⏳ |
| **5** | Menu & category management: CRUD, ordering, availability, veg/non-veg, images via Supabase Storage | ⏳ |
| **6** | Public QR menu (`/cafe/:slug`) + QR code generation & download per cafe | ⏳ |
| **7** | Cart & digital ordering: cart state, checkout validation, `place_order` RPC, order confirmation page | ⏳ |
| **8** | Order management: status workflow, realtime updates (Supabase Realtime), sound/toast notifications | ⏳ |
| **9** | Customer management (search/filter, new vs returning) + automated loyalty (rules, rewards, ledger, redemption, guest portal) | ⏳ |
| **10** | Theme customisation UI: apply one of 20 presets with live preview, per-cafe only; optional overrides | ⏳ |
| **11** | Analytics: daily/weekly/monthly sales, trends, top products, retention, new vs returning, AOV (Recharts, real data) | ⏳ |
| **12** | Super admin console: platform KPIs, cafe management, user management, subscriptions, platform analytics, AI-ready hooks | ⏳ |
| **13** | Security audit, negative RLS tests, bug fixing, accessibility pass, performance, deployment preparation | ⏳ |

---

## Phase 1 — delivered

**Setup & tooling**

- Vite 7 + React 19 + TypeScript 5.9 (strict, project references) + Tailwind CSS v4 (`@tailwindcss/vite`).
- ESLint 10 flat config with TypeScript, React Hooks (React Compiler rules) and React Refresh plugins.
- Path alias `@/*`, route-level code splitting, vendor chunking, `.env.example`, `.gitignore`, `components.json`.
- Dependencies pinned to verified compatible versions: `@supabase/supabase-js` 2.121, `react-router-dom`
  7.18, `@tanstack/react-query` 5.108, `react-hook-form` 7.94, `zod` 4.6, `recharts` 3.11, `qrcode` 1.5,
  `lucide-react` 1.95, Radix primitives, `sonner` 2.0, `date-fns` 4.4.

**Frontend foundation**

- Design tokens (light + dark), typography, base styles, motion with reduced-motion support.
- 20 shadcn-style UI primitives (button, input, textarea, label, card, badge, separator, skeleton, dialog,
  dropdown-menu, select, tabs, switch, checkbox, avatar, tooltip, alert, …).
- Brand assets: logo mark/wordmark, favicon.
- Marketing site: nav, hero with theme-rendered phone mock, bento features, how-it-works, interactive theme
  gallery (20 presets + category filters + live preview), pricing, CTA, footer, legal pages, 404.
- Auth: provider (session restore, profile/role loading, sign in/up/out, password reset), guarded routes,
  login/signup/forgot/reset pages with Zod validation, password visibility toggle, error translation,
  email-confirmation and expired-link states, Supabase setup guide when unconfigured.
- Theme catalog: 20 themes as typed token sets with CSS-variable export, luminance + dark detection.
- Plan catalog shared by marketing and (later) subscriptions.

**Verification performed**

- `npx tsc -b` — clean. `npm run lint` — clean. `npm run build` — success, vendor chunks split.
- Landing rendered at 1440 px (all sections) and 390 px (no horizontal overflow, `scrollWidth === innerWidth`).
- Auth pages rendered at 1440 px; login and signup validation paths, intent toggle, submit error handling and
  button state verified in the browser; `/app` and `/admin` redirect unauthenticated visitors to `/login`;
  unknown routes render the 404 page.
- Theme gallery interaction verified: selecting a theme updates the live phone preview and info panel;
  category filter narrows to the correct themes.

**Notes / deferred**

- Auth was exercised against placeholder credentials (network unreachable → friendly error). Real sign-up,
  session and role flows are completed and tested in Phase 2 once Supabase credentials exist.
- `vendor-supabase` (~60 kB gzip) loads on first paint because the auth provider needs the client; a
  deferred client init can be revisited during the Phase 13 performance pass.

---

## Phase 2 — delivered (hosted verification pending)

**Database layer (`supabase/`)**

- Seven idempotent migrations: `0001` enums → `0002` 13 core tables with checks/FKs/indexes/grants →
  `0003` RLS helpers, `auth.users` sign-up trigger, guard + validation triggers → `0004` RLS policies on
  every table → `0005` `create_cafe` RPC → `0006` `cafe-assets` Storage bucket + per-cafe folder policies
  → `0007` 20-theme seed (generated from `src/features/themes/themes.ts`, `npm run seed:themes`).
- Defense in depth: minimal table/column grants for `anon`/`authenticated`, RLS on all 13 tables,
  RPC-only writes for orders, order items and the loyalty ledger, column-limited profile updates,
  SQL-only role promotion, guard triggers for billing/ownership/order status/customer stats.
- Typed data layer: `src/types/database.ts` (column-accurate `Database` types) and a
  `SupabaseClient<Database>`-typed client in `src/lib/supabase.ts`; `src/types/index.ts` kept aligned.
- Verification tooling: `supabase/checks/verify_phase2.sql` (21 PASS/FAIL checks for the hosted SQL
  Editor), `supabase/README.md` runbook (Option B), and `npm run verify:db` — a PGlite (PostgreSQL in
  WASM) harness that applies all migrations twice and runs 173 assertions: sign-up role mapping
  (owner/customer/forged `super_admin`), profile/cafe/customer/order guards, `create_cafe` validation
  and provisioning, cross-tenant RLS isolation for anon/customers/staff/owners/admin, loyalty ledger
  invariants and storage folder policies. Its final step runs `verify_phase2.sql` (21/21 PASS).

**Verification performed**

- `npm run verify:db` — 173 checks passed, 0 failed.
- `npx tsc -b`, `npm run lint`, `npm run build` — clean.
- **Hosted verification pending (Option B):** apply `0001` → `0007` in the Supabase SQL Editor, run the
  verification query, fill `.env.local`, then run the auth + negative-tenancy checks listed in
  [PHASE_2_SUPABASE.md §6](PHASE_2_SUPABASE.md#6-verification). Phase 3 starts once that passes.
