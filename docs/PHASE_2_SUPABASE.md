# Phase 2 — Supabase schema, auth, roles & RLS

> **Status: delivered and verified locally — hosted Supabase run pending.**
> All seven migrations, the verification query, the PGlite regression suite and the typed database
> types are in the repository. They were applied twice in order and exercised against PostgreSQL
> (PGlite) with 173 assertions. The only remaining step is running the SQL in your hosted Supabase
> project (Option B) and confirming the hosted auth/RLS behaviour before Phase 3 starts.
>
> **Runbook:** [`supabase/README.md`](../supabase/README.md) — step-by-step instructions for the
> Supabase SQL Editor, dashboard settings, verification, `.env.local` and troubleshooting.

---

## 1. Delivered files

| File | What it contains |
| --- | --- |
| `supabase/migrations/0001_extensions_and_enums.sql` | 6 enum types: `user_role`, `cafe_role`, `order_status`, `loyalty_tx_type`, `subscription_plan`, `subscription_status` |
| `supabase/migrations/0002_core_tables.sql` | 13 tables, checks, FKs, indexes, grants/revokes for API roles, `updated_at` triggers, `orders` Realtime publication |
| `supabase/migrations/0003_functions_and_triggers.sql` | RLS helpers, `set_updated_at`, `handle_new_user` + profile backfill, `guard_profile_updates`, `guard_cafe_updates`, `guard_customer_writes`, `guard_order_updates`, `validate_cafe_member`, `validate_product_category`, `validate_order_item`, `validate_loyalty_transaction`, function grants/revokes |
| `supabase/migrations/0004_rls_policies.sql` | RLS enabled on all 13 tables + every policy |
| `supabase/migrations/0005_rpc_functions.sql` | `create_cafe(...)` tenant provisioning RPC |
| `supabase/migrations/0006_storage_cafe_assets.sql` | `cafe-assets` bucket (public, 5 MB, images only) + 4 folder-scoped policies on `storage.objects` |
| `supabase/migrations/0007_seed_themes.sql` | 20-theme seed generated from `src/features/themes/themes.ts` (`npm run seed:themes`) |
| `supabase/checks/verify_phase2.sql` | Read-only verification query: 21 PASS/FAIL rows to run in the SQL Editor after the migrations |
| `supabase/local/pglite-bootstrap.sql` | Local-only stubs for `auth`/`storage`/API roles (never run on Supabase) |
| `scripts/verify-db.mjs` | `npm run verify:db` — local PostgreSQL (PGlite) regression suite |
| `scripts/generate-theme-seed.mjs` | `npm run seed:themes` — regenerates `0007` from the theme catalog |
| `src/types/database.ts` | Column-accurate `Database` type (tables, enums, RPCs) mirroring the schema |
| `src/lib/supabase.ts` | Supabase client is now `SupabaseClient<Database>` |

All SQL files are **idempotent / safe to re-run**.

---

## 2. Schema (as implemented)

All tables live in `public`, use UUID primary keys (`gen_random_uuid()`), and carry
`created_at`/`updated_at` maintained by `set_updated_at()`. Money is `numeric` throughout.

### Identity

- **`profiles`** — `id uuid PK → auth.users(id) on delete cascade`, `full_name`, `phone`, `avatar_url`,
  `role user_role not null default 'customer'`, timestamps. `email` stays in `auth.users` and is not
  duplicated.
- **`handle_new_user()`** trigger `on_auth_user_created` (after insert on `auth.users`): creates the
  profile with `full_name` from metadata (trimmed, max 120 chars) and maps only
  `requested_role = 'cafe_owner'` to `cafe_owner`; **everything else — including `staff` and
  `super_admin` — becomes `customer`**. Existing auth users are backfilled during migration.

### Tenancy

- **`cafes`** — `id`, `owner_id → profiles` (delete restricted), `slug text` (`^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$`,
  unique index — no `citext` extension required), `name` (2–80), `tagline`, `description`, `logo_url`,
  `cover_url`, `phone`, `email`, `address`, `city`, `country`, `currency char(3) default 'USD'` (ISO
  pattern), `tax_rate numeric(5,2) default 0`, `timezone default 'UTC'`, `is_active default true`,
  `accepts_orders default true`, `theme_id → themes(id)` default `'coffee-house'`, `theme_overrides`,
  `subscription_plan default 'starter'`, `subscription_status default 'trialing'`,
  `trial_ends_at default now() + interval '14 days'`, timestamps.
- **`cafe_members`** — `(cafe_id, user_id)` PK, `role cafe_role` (`owner` | `staff`), `created_at`.
  One user may belong to several cafes. Triggers keep membership coherent with `profiles.role` and
  `cafes.owner_id`:
  - an `owner` membership requires the user's profile role to be `cafe_owner` and the cafe's `owner_id`
    to match; the owner membership cannot be deleted or demoted while the cafe exists;
  - adding a `staff` member requires the user's profile role to be `staff` or `cafe_owner`.

### Menu

- **`categories`** — `id`, `cafe_id → cafes on delete cascade`, `name`, `description`, `sort_order`,
  `is_active`, timestamps. Unique `(cafe_id, lower(name))`, index `(cafe_id, sort_order)`.
- **`products`** — `id`, `cafe_id`, `category_id → categories on delete set null`, `name`, `description`,
  `price numeric(10,2) check (price >= 0)`, `image_url`, `is_veg default true`, `is_available default true`,
  `is_featured default false`, `sort_order`, `tags text[] default '{}'`, timestamps. Indexes
  `(cafe_id, category_id)` and GIN on `tags`. Trigger `validate_product_category` rejects a category that
  belongs to a different cafe.

### Customers & loyalty

- **`customers`** — `id`, `cafe_id`, `user_id → profiles` (nullable; links a signed-in guest), `name`,
  `phone`, `email`, `total_orders`, `total_spent`, `loyalty_points check (>= 0)`, `first_order_at`,
  `last_order_at`, timestamps. Unique `(cafe_id, phone)`.
- **`loyalty_settings`** — `cafe_id PK → cafes`, `is_enabled default true`,
  `points_per_currency numeric(8,2) default 1`, `min_order_amount numeric(10,2) default 0`,
  `redeem_value_per_point numeric(8,4) default 0.01`, `updated_at`.
- **`loyalty_rewards`** — `id`, `cafe_id`, `name`, `description`, `points_cost check (> 0)`,
  `is_active`, timestamps.
- **`loyalty_transactions`** — `id`, `cafe_id`, `customer_id`, `order_id` (nullable), `type
  loyalty_tx_type` (`earn` | `redeem` | `adjust`), `points` (signed, non-zero), `balance_after check (>= 0)`,
  `note`, `created_at`. Checks require `earn` to be positive and `redeem` to be negative (`adjust` may be
  either sign). **Unique partial index `loyalty_tx_one_earn_per_order` on `(order_id) WHERE type = 'earn'`**
  makes double point allocation impossible. The validation trigger ensures the customer and order
  referenced by a ledger row belong to the same cafe as the transaction.

### Orders

- **`orders`** — `id`, `cafe_id`, `order_number`, `customer_id → customers on delete set null` (nullable),
  `customer_name`, `customer_phone`, `table_number`, `notes`, `status order_status`, `subtotal`, `tax`,
  `discount`, `total`, `points_earned`, `points_awarded_at`, timestamps.
  Unique `(cafe_id, order_number)`; indexes `(cafe_id, created_at desc)`, `(cafe_id, status)`.
- **`order_items`** — `id`, `order_id on delete cascade`, `cafe_id` (denormalised for RLS),
  `product_id → products on delete set null`, `product_name` and `unit_price` (snapshots),
  `quantity check (> 0)`, **`line_total numeric generated always as (unit_price * quantity) stored`**,
  `notes`. Trigger `validate_order_item` enforces: item `cafe_id` matches the parent order's cafe and the
  product belongs to the same cafe.

### Platform

- **`themes`** — `id text PK` (`^[a-z0-9-]{2,40}$`), `name`, `tagline`, `category` (one of the 7 catalog
  categories), `description`, `is_premium`, `sort_order`, `tokens jsonb`, timestamps. Seeded with all 20
  presets (5 premium) from `src/features/themes/themes.ts`.
- **`subscriptions`** — `id`, `cafe_id unique → cafes`, `plan subscription_plan`, `status
  subscription_status`, `amount numeric(10,2)`, `currency`, `started_at`, `current_period_end`, timestamps.

Deferred from the original blueprint: `audit_logs` (Phase 12) and a separate `order_counters` table
(order numbers are unique per cafe and will be generated atomically inside `place_order` in Phase 7).
`accepts_orders` exists on `cafes` but is intentionally not yet part of the public read policy; it will
gate `place_order` in Phase 7.

---

## 3. Privilege & RLS model

Three layers, all enforced in PostgreSQL:

1. **Table/column grants.** Supabase grants everything on new `public` tables to `anon` and
   `authenticated` by default. Every migration explicitly revokes that and grants only what each API role
   needs. `anon` has `SELECT` on `themes, cafes, categories, products, loyalty_settings, loyalty_rewards`
   only. `authenticated` receives the reads/writes its policies expect; **no role receives INSERT on
   `orders`, no role receives any write on `order_items` or `loyalty_transactions`**, and `profiles`
   only grants column-level `UPDATE` on `full_name, phone, avatar_url`.
2. **RLS policies** (all 13 tables have RLS enabled).
3. **Triggers.** Guard triggers run as `SECURITY INVOKER` and act only when `current_user` is `anon` or
   `authenticated` (a direct PostgREST call). `SECURITY DEFINER` RPCs and the SQL Editor run as the owner
   (`postgres`) and are therefore trusted for billing, ownership, statistics and status changes.
   Validation triggers are `SECURITY DEFINER`, pin `search_path = ''` and raise `42501` on violations.

### Helper functions (all `SECURITY DEFINER`, `STABLE`, `search_path = ''`)

| Function | True when |
| --- | --- |
| `is_super_admin()` | caller's `profiles.role = 'super_admin'` |
| `is_cafe_member(cafe_id)` | caller is in `cafe_members` for that cafe **and** their profile role is `cafe_owner` or `staff` |
| `is_cafe_owner(cafe_id)` | caller has `cafe_members.role = 'owner'` for that cafe **and** profile role `cafe_owner` |
| `is_cafe_active(cafe_id)` | the cafe exists and `is_active = true` |
| `try_uuid(text)` | immutable safe cast used by Storage policies (`NULL` on malformed input instead of an error) |

### Policy matrix (as implemented in `0004`)

| Table | `anon` | `authenticated` (non-member / customer) | Member (staff) | Owner | `super_admin` |
| --- | --- | --- | --- | --- | --- |
| `themes` | read | read | read | read | read |
| `profiles` | — | own row; update own `full_name/phone/avatar_url` | same | same | read all |
| `cafes` | read active | read active | read own cafe (even if inactive) | update own cafe (billing/ownership fields blocked by guard) | read all, update any, delete |
| `cafe_members` | — | own row if member | read own row | read all rows of own cafe; add/update/remove `staff` only | full |
| `categories` | read active rows of active cafes | public rows only | CRUD own cafe | CRUD own cafe | read all |
| `products` | read available products in active categories of active cafes | public rows only | CRUD own cafe | CRUD own cafe | read all |
| `customers` | — | own CRM records (`user_id = auth.uid()`), read-only | read own cafe | read + insert/update/delete (stats/loyalty fields guarded) | read all |
| `loyalty_settings` | read enabled rows of active cafes | public rows only | read own cafe | read + write own cafe | read all |
| `loyalty_rewards` | read active rewards where loyalty is enabled and cafe active | public rows only | read own cafe | read + write own cafe | read all |
| `orders` | — | own orders (via linked customer record); update none | read own cafe; update allowed by policy but guard permits **only `notes`** | same | read all |
| `order_items` | — | items of own orders | read own cafe | read own cafe | read all |
| `loyalty_transactions` | — | own ledger rows (via linked customer record) | read own cafe | read own cafe | read all |
| `subscriptions` | — | — | — | read own | full |

Not shown above: there is **no INSERT policy on `cafes`** (created only by `create_cafe`), no write
policies at all on `orders`, `order_items` or `loyalty_transactions` for API roles, and `anon` has no
policies or grants on profiles, memberships, customers, orders, order items, ledger or subscriptions.

### Guard triggers

| Trigger | Blocks from API roles (`anon`/`authenticated`) |
| --- | --- |
| `guard_profile_updates` | any change to `role`, `id` or `created_at`; `full_name`, `phone`, `avatar_url` and `updated_at` remain editable |
| `guard_cafe_updates` | for non-admin API callers: changes to `owner_id`, `subscription_plan`, `subscription_status`, `trial_ends_at` — billing and ownership are SQL/RPC-only |
| `guard_customer_writes` | on INSERT forces `total_orders = 0`, `total_spent = 0`, `loyalty_points = 0`, `first_order_at`/`last_order_at`/`user_id` = null; on UPDATE blocks changes to `cafe_id`, `user_id`, the stats/points fields, order timestamps and `created_at` |
| `guard_order_updates` | every column change except `notes` (status, totals, customer, cafe, timestamps) |
| `validate_cafe_member` | `owner` membership only for the cafe's `owner_id` whose profile role is `cafe_owner`; `staff` membership only for profiles with role `staff` or `cafe_owner` |
| `validate_product_category`, `validate_order_item`, `validate_loyalty_transaction` | cross-tenant references (product↔category, item↔order↔product, ledger↔customer↔order) must share the same cafe |

Exact rules live in `supabase/migrations/0003_functions_and_triggers.sql` and are exercised by
`scripts/verify-db.mjs`.

---

## 4. RPC functions

Phase 2 ships **`create_cafe`** only — the tenant-provisioning backend for the Phase 3 onboarding wizard.

```sql
public.create_cafe(
  p_name text,
  p_slug text,
  p_theme_id text default 'coffee-house',
  p_tagline text default null,
  p_description text default null,
  p_phone text default null,
  p_email text default null,
  p_address text default null,
  p_city text default null,
  p_country text default null,
  p_currency text default 'USD',
  p_timezone text default 'UTC'
) returns public.cafes
```

- `SECURITY DEFINER`, `search_path = ''`; execute revoked from `public` and `anon`, granted to
  `authenticated`.
- Requires a signed-in user whose `profiles.role = 'cafe_owner'` (else `42501`).
- Validates: name 2–80 chars, slug pattern, 3-letter uppercase currency, timezone ≤ 64 chars, theme
  exists; duplicate slug raises `23505`; invalid input raises `22023`.
- In one transaction: inserts the cafe (`trial_ends_at = now() + 14 days`), the owner's `cafe_members`
  row, default `loyalty_settings`, and a `starter` / `trialing` subscription with `amount = 0` and
  `current_period_end = trial_ends_at`, then returns the created cafe row.

Deferred to their phases (documented in the migration headers): `get_public_menu` (6), `place_order` (7),
`update_order_status` (8), `complete_order` / `redeem_reward` / `get_guest_loyalty` (9),
`get_cafe_analytics` (11), `get_platform_stats` (12). Until then orders, order items and loyalty ledger
rows can only be written by SQL/service-role scripts — never directly by API clients.

---

## 5. Storage (`cafe-assets`)

- Bucket `cafe-assets`: **public**, file size limit **5 MB**, allowed MIME types
  `image/jpeg, image/png, image/webp, image/avif, image/gif`.
- Object paths are keyed by cafe: `{cafe_id}/logo.png`, `{cafe_id}/cover.jpg`,
  `{cafe_id}/products/{product_id}.webp`, … The first path segment must be the cafe's UUID.
- Policies on `storage.objects`:
  - `cafe_assets_public_read` — `SELECT` for `anon, authenticated` on the bucket (public menus).
  - `cafe_assets_member_insert` — `INSERT` for `authenticated` when the folder cafe passes
    `is_cafe_member(try_uuid(foldername(name)[1]))`.
  - `cafe_assets_member_update` — `UPDATE` with the same `USING` and `WITH CHECK` (cannot move an object
    into another cafe's folder).
  - `cafe_assets_member_delete` — `DELETE` with the same check.
- Customers, guests and members of other cafes cannot upload, overwrite or delete; malformed folder names
  are denied cleanly (`try_uuid` returns `NULL`, never a cast error).

---

## 6. Verification

### 6.1 Local checks — already run and passing

| Check | Result |
| --- | --- |
| `npm run verify:db` (PGlite, real PostgreSQL engine) | **173 checks passed, 0 failed** — applies all 7 migrations **twice**, then runs auth-trigger, guard, RLS, RPC, ledger and storage assertions across 6 test users and 2 cafes |
| `supabase/checks/verify_phase2.sql` executed against the migrated database | **21 / 21 PASS** (the suite also runs this file as its final check) |
| `npx tsc -b` | Clean |
| `npm run lint` | Clean |
| `npm run build` | Success |

The local suite proves the SQL logic, grants, triggers and policies behave as intended. It cannot prove
Supabase-hosted specifics (GoTrue sign-up metadata actually arriving in `raw_user_meta_data`, PostgREST
exposing only the intended RPCs, the hosted `auth.users` trigger, real JWT claims in `auth.uid()`,
Storage API enforcement). Those need your project.

### 6.2 Hosted run — what you do (see `supabase/README.md`)

1. Check Authentication settings (Email provider, Site URL `http://localhost:5173`, redirect URLs
   `/login` and `/reset-password`, password min length 8).
2. Run migrations `0001` → `0007` in the SQL Editor, one file per query, in order.
3. Run `supabase/checks/verify_phase2.sql` → expect 21 rows, all `PASS`.
4. Put `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`, restart `npm run dev`.

### 6.3 Hosted end-to-end tests — run together once `.env.local` is live

Browser flows:

- Unauthenticated `/app` or `/admin` → redirected to `/login`.
- Sign up as **Cafe owner** → profile `role = cafe_owner` → lands on `/onboarding`.
- Sign up as **Guest** → profile `role = customer` → lands on `/account`.
- Forged sign-up via the Auth API with `data.requested_role = 'super_admin'` and `'staff'` → profile is
  `customer` (verified through sign-up response / profile read).
- Promote a test user to `super_admin` via SQL → `/admin` opens, `/app` redirects to `/admin`.
- Password reset email round-trip → `/reset-password` → new password works.

API-level negative tenancy tests (anon key + user JWTs only, direct REST calls):

- Owner A cannot select/update/delete Owner B's cafe, categories, products, customers, orders, order
  items, ledger, memberships or subscription.
- `anon` cannot read `profiles, customers, cafe_members, orders, order_items, loyalty_transactions,
  subscriptions`; can read active `cafes`, `categories`, available `products`, enabled loyalty config,
  active rewards and `themes` (20).
- `anon` cannot execute `create_cafe`; a `customer` calling it gets a permission error.
- Owner A calling `create_cafe` via REST gets a cafe row, owner membership, default loyalty settings and
  a trialing `starter` subscription; duplicate slug gets `23505`.
- Direct INSERT/UPDATE/DELETE on `orders`, `order_items`, `loyalty_transactions` is rejected for every
  API role; `orders.notes` update works for own cafe members only; `orders.status` is rejected.
- `profiles`: user can update own `full_name`, cannot update `role`; cannot read another profile.
- Customer can read only their own `customers` row(s), own orders/order items and own ledger rows.
- Storage: owner uploads into `{own_cafe_id}/...`; upload into `{other_cafe_id}/...` is rejected;
  malformed folder rejected; public read works.

Phase 3 does **not** start until this hosted verification passes.

---

## 7. What Phase 3 will build on top

- Onboarding wizard wired to `create_cafe` (name, slug availability, theme preview, currency/timezone),
  followed by cafe settings and the workspace context that resolves the active cafe from
  `cafe_members`.
- A dev-only seed script for demo cafes/categories/products/orders will arrive with the dashboards that
  read that data.
