# CafeLoop — Architecture

## 1. System overview

CafeLoop is a **single-page React application backed directly by Supabase**. There is no custom application
server: all business rules that must not be trusted to the browser live in PostgreSQL as Row Level Security
policies and `SECURITY DEFINER` functions. This keeps the operational surface small while giving each cafe
hard tenant isolation.

```
┌──────────────────────────── Browser (React SPA) ────────────────────────────┐
│  Marketing landing  │  Auth screens  │  Owner workspace  │  Admin  │ Guest  │
│  Public QR menu  ──────────────────────────────────────────────────────────  │
│  • React Router (lazy routes)     • TanStack Query (server cache)            │
│  • AuthProvider (session + profile + role)                                   │
│  • Theme engine (CSS custom properties scoped to a menu wrapper)             │
└───────────────────────────────┬──────────────────────────────────────────────┘
                                │ HTTPS  (Supabase anon key + user JWT)
                     ┌──────────▼───────────┐
                     │      Supabase        │
                     │  Auth (JWT)          │
                     │  PostgREST + RLS     │  ← authority for every read/write
                     │  PostgreSQL + RPCs   │  ← atomic order/loyalty transactions
                     │  Realtime (orders)   │
                     │  Storage (images)    │
                     └──────────────────────┘
                     (Edge Functions — optional, Phase 12+/AI hooks)
```

**Key principle:** the frontend never sends a cafe ID, price or total that it expects to be believed.
Public flows resolve the cafe by `slug`; owner flows derive the cafe from the authenticated membership;
order totals are recomputed in the database from `products.price`.

---

## 2. Roles and access model

| Role | Where it is stored | Surfaces |
| --- | --- | --- |
| `super_admin` | `profiles.role` (assigned manually in SQL only) | `/admin` platform console |
| `cafe_owner` | `profiles.role` + `cafe_members.role = 'owner'` | `/app` for owned cafes |
| `staff` | `profiles.role` + `cafe_members.role = 'staff'` | `/app` for assigned cafes |
| `customer` | `profiles.role` | `/account` guest portal |

- Sign-up lets a visitor choose **Cafe owner** or **Guest**; the trigger maps the request to `cafe_owner` or
  `customer` only. Privileged roles can never be self-assigned.
- `cafe_members (cafe_id, user_id, role)` is the tenant membership table. One user may belong to several cafes
  (Scale plan), so the workspace resolves the *active* cafe from this table.
- A user with no cafe yet is routed to `/onboarding` where Phase 3 creates the cafe atomically.

### Route map

| Path | Access | Rendering |
| --- | --- | --- |
| `/` | public | Landing (eager) |
| `/login`, `/signup`, `/forgot-password`, `/reset-password` | public (redirect if signed in) | lazy, `AuthPage` wrapper |
| `/onboarding` | any authenticated user without a cafe | lazy, `RequireAuth` |
| `/app/*` | `cafe_owner`, `staff` | lazy, `RequireAuth allow` |
| `/admin/*` | `super_admin` | lazy, `RequireAuth allow` |
| `/account/*` | `customer` | lazy, `RequireAuth allow` |
| `/cafe/:slug` | public | lazy, public menu in the cafe’s theme |
| `/terms`, `/privacy` | public | lazy |
| `*` | public | 404 |

`RequireAuth` and `AuthPage` handle loading, missing configuration, unauthenticated redirects (preserving the
intended path) and wrong-role redirects to the user’s own home. They are UX conveniences — RLS is the boundary.

---

## 3. Data model (implemented in `supabase/migrations`)

The column-level schema lives in [PHASE_2_SUPABASE.md §2](PHASE_2_SUPABASE.md#2-schema-as-implemented)
and `supabase/migrations/`. Logical model:

```
auth.users 1─1 profiles
profiles 1─* cafe_members *─1 cafes
cafes 1─* categories 1─* products
cafes 1─* orders 1─* order_items
cafes 1─* customers 1─* loyalty_transactions
cafes 1─1 loyalty_settings
cafes 1─* loyalty_rewards
cafes 1─* subscriptions
orders *─1 customers (nullable for first-time guests until upserted)
loyalty_transactions *─1 orders (nullable for manual adjustments)
```

Design decisions:

- **Money** is stored as `numeric(10,2)` (no floating point). Currency lives on the cafe.
- **Order numbers** are human-friendly and unique per cafe: `unique (cafe_id, order_number)`, separate
  from UUID primary keys. The next number is assigned atomically inside the `place_order` RPC (Phase 7).
- **Order items snapshot** product name and unit price so later menu edits never rewrite history;
  `line_total` is a stored generated column (`unit_price × quantity`).
- **Loyalty is a ledger**: `loyalty_transactions` stores positive/negative point movements with
  `balance_after`. A partial unique index on `(order_id) WHERE type = 'earn'` makes double allocation
  impossible; `customers.loyalty_points` is updated in the same transaction that writes the ledger row.
- **Subscriptions** drive platform revenue: one row per cafe (plan, status, amount, period) written at
  onboarding (`create_cafe`) and managed from the Super Admin console.

---

## 4. Tenancy & Row Level Security

Implemented in `supabase/migrations/0003_functions_and_triggers.sql` and `0004_rls_policies.sql`. Three
layers enforce isolation in PostgreSQL:

1. **Grants** — `anon`/`authenticated` only receive the table and column privileges the API needs
   (`profiles` update is limited to `full_name, phone, avatar_url`; orders, order items and the loyalty
   ledger are RPC-only writes).
2. **RLS** — enabled on all 13 tables; policies are the tenant boundary.
3. **Triggers** — `SECURITY INVOKER` guards act only when `current_user` is `anon`/`authenticated`
   (blocking role/ownership/billing/status/stat changes), while `SECURITY DEFINER` validators keep
   cross-tenant references consistent.

Helper functions (all `SECURITY DEFINER`, `STABLE`, `search_path = ''`):

- `is_super_admin()` → caller’s `profiles.role = 'super_admin'`
- `is_cafe_member(cafe_id)` → caller is in `cafe_members` for the cafe and their profile role is
  `cafe_owner` or `staff`
- `is_cafe_owner(cafe_id)` → `cafe_members.role = 'owner'` for the cafe and profile role `cafe_owner`
- `is_cafe_active(cafe_id)` → the cafe exists and `is_active = true`
- `try_uuid(text)` → safe UUID cast for Storage folder names (`NULL` on malformed input)

Policy matrix (see `0004_rls_policies.sql` for exact predicates):

| Table | `anon` | Customer (non-member) | Member (staff) | Owner | Super admin |
| --- | --- | --- | --- | --- | --- |
| `themes` | read | read | read | read | read |
| `profiles` | — | own row (read, limited update) | same | same | read all |
| `cafes` | read active | read active | read own | update own (billing/ownership guarded) | read all / update / delete |
| `cafe_members` | — | own row if member | read own row | read + manage `staff` of own cafe | all |
| `categories`, `products` | read active/available rows of active cafes | public rows only | CRUD own cafe | CRUD own cafe | read all |
| `customers` | — | own CRM records, read-only | read own cafe | read + write (stats guarded) | read all |
| `loyalty_settings`, `loyalty_rewards` | read enabled/active rows of active cafes | public rows only | read own cafe | read + write own cafe | read all |
| `orders`, `order_items` | — | own orders/items (read-only) | read own cafe; orders update limited to `notes` by guard | same | read all |
| `loyalty_transactions` | — | own ledger rows | read own cafe | read own cafe | read all |
| `subscriptions` | — | — | — | read own | full |

`cafes` rows are created only through `create_cafe()` (no INSERT policy). `place_order` (Phase 7),
`update_order_status` (Phase 8) and `complete_order` / `redeem_reward` (Phase 9) will be the only ways
orders and points change, keeping money and loyalty logic server-side. Storage objects in the public
`cafe-assets` bucket are writable only by members when the first path segment (`{cafe_id}/…`) passes
`is_cafe_member(try_uuid(...))`.

The full table-by-table matrix, guard rules and RPC contract are documented in
[PHASE_2_SUPABASE.md §3–§5](PHASE_2_SUPABASE.md#3-privilege--rls-model).

---

## 5. Frontend architecture

### State ownership

| Concern | Owner |
| --- | --- |
| Session, current user, profile, role | `AuthProvider` (Supabase Auth events) |
| Server data (menus, orders, analytics) | TanStack Query per route/feature (Phase 4+) |
| Cart | Cart feature with `localStorage` persistence keyed by cafe slug (Phase 7) |
| Public menu theme | `themeCssVars(theme)` applied to the menu wrapper only |
| Dashboard UI theme (light/dark) | `.dark` class on `<html>` using the token set in `index.css` |

### Theming engine

`src/features/themes/themes.ts` is the single source of truth for 20 themes. Each theme is pure data
(`ThemeTokens`): colors, optional layered `backgroundImage`, radius, border width, shadow, display/body font
stacks, heading weight/tracking/case and label casing. `themeCssVars(theme)` converts tokens into
`--cafe-*` custom properties. The public menu wrapper receives those variables (plus font-family), so theme
changes are *scoped* and can never affect the dashboard or another cafe. Google Fonts for all display faces
are loaded once in `index.html`. Tailwind is not required to vary per theme — inline CSS variables do the work.

Helpers `luminance()`, `isDarkTheme()` and the token fields drive contrast decisions (e.g., header text color).

### Styling system

- Tailwind CSS v4 with `@theme inline` mapping semantic tokens to CSS variables (`background`, `foreground`,
  `card`, `primary`, `accent`, `success`, `gold`, charts, sidebar, …).
- Dark mode via class (`@custom-variant dark`) with a complete `.dark` token set.
- shadcn/ui-compatible primitives in `src/components/ui` (Radix + CVA + `tailwind-merge`), configured by
  `components.json` for future `npx shadcn add` usage.
- Typography: **Instrument Sans** for UI, **Fraunces** for display headings; theme-specific families
  (Playfair Display, Cormorant Garamond, DM Sans, Space Grotesk, Libre Baskerville, Nunito, Outfit,
  DM Serif Display, Shippori Mincho, Bricolage Grotesque) are loaded in `index.html` with `display=swap`.
- Motion: short `cafe-loop` entrance animations, reduced-motion respected globally.

### Build & performance

- Route-level code splitting via React Router `lazy`; landing is the only eager route.
- Vendor chunking (`react`, `router`, `supabase`, `radix`, `query`, `icons`, `sonner`, `schemas`) for
  long-lived caching.
- Strict TypeScript (`noUnusedLocals`, `noUncheckedSideEffectImports`, `verbatimModuleSyntax`).

---

## 6. AI-readiness (Phase 12+)

No paid AI API is wired in. The architecture keeps AI as an **optional, server-side layer**:

- Planned Edge Function `ai-insights` accepts a cafe-scoped, already-aggregated payload (top products,
  sales trend, retention) produced under the caller’s JWT, so tenant rules apply.
- Provider adapter interface (`AiProvider`) will wrap Hugging Face Inference or any OpenAI-compatible
  endpoint, configured by server-side secrets (never in the client bundle).
- UI surfaces (Assistant panel, feedback analysis, marketing copy generator, recommendations) will consume a
  single `/ai/*` contract and degrade gracefully when no provider is configured.

---

## 7. Security checklist (tracked through Phase 13)

- [x] Only anon key in client env; env validation with placeholder detection.
- [x] Auth screens validate with Zod; Supabase errors translated to safe messages.
- [x] Role-based route guards + redirect loops prevented.
- [x] `super_admin` cannot be self-assigned at sign-up (database trigger maps it to `customer`; verified locally).
- [x] RLS enabled on all 13 tables with local negative tests (`npm run verify:db`, 173 checks).
- [ ] Hosted negative tenancy tests against the real Supabase project (Phase 2 sign-off / 13).
- [ ] `place_order` recomputes prices/server totals; no client price trust (Phase 7).
- [ ] Loyalty idempotency exercised by transaction RPCs (unique index + guards already in place; Phase 9).
- [ ] Realtime subscription scoped to the user’s cafe (Phase 8).
- [x] Storage bucket `cafe-assets` with per-cafe prefix policies (migration `0006`; locally tested).
- [ ] Security audit & dependency audit before deployment (Phase 13).
