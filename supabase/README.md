# CafeLoop · Supabase setup runbook (Phase 2)

Everything on the database side of Phase 2 lives in this folder. This runbook walks through applying
it to a hosted Supabase project **manually through the Supabase SQL Editor** (Migration Option B) and
verifying the result.

> **You never need to share the database password, a `service_role` key or a personal access token.**
> Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are needed by the browser app; both are public.

---

## What is in this folder

| Path | Purpose |
| --- | --- |
| `migrations/0001_extensions_and_enums.sql` | 6 enum types (`user_role`, `cafe_role`, `order_status`, `loyalty_tx_type`, `subscription_plan`, `subscription_status`) |
| `migrations/0002_core_tables.sql` | 13 tables, constraints, indexes, `updated_at` triggers support, column/table grants, Realtime publication for `orders` |
| `migrations/0003_functions_and_triggers.sql` | RLS helpers, sign-up trigger on `auth.users`, profile backfill, integrity/guard triggers, validation triggers |
| `migrations/0004_rls_policies.sql` | Row Level Security enabled on all 13 tables + policies |
| `migrations/0005_rpc_functions.sql` | `create_cafe(...)` — the only way a cafe tenant is provisioned |
| `migrations/0006_storage_cafe_assets.sql` | `cafe-assets` bucket (public read, 5 MB, image MIME types) + per-cafe folder policies |
| `migrations/0007_seed_themes.sql` | Seeds all 20 themes from `src/features/themes/themes.ts` (generated; regenerate with `npm run seed:themes`) |
| `checks/verify_phase2.sql` | Read-only verification query returning 21 PASS/FAIL rows |
| `local/pglite-bootstrap.sql` | **Local testing only — never run on Supabase.** Emulates the slice of `auth`/`storage` PGlite needs |

Every migration is **idempotent**: running it twice (or re-running the whole set) is safe. They have
already been applied twice in order and exercised by `npm run verify:db` (173 assertions) against a real
PostgreSQL engine (PGlite). What remains is applying them to your hosted project and verifying the
hosted auth/API surface.

---

## Step 0 — Create / open your Supabase project

Any project works (the free tier is sufficient). Open the **SQL Editor** from the left sidebar and
use **New query** for each file below.

---

## Step 1 — Auth dashboard settings

In **Authentication**:

1. **Providers → Email**: enabled (it is by default).
   - **Confirm email**: either setting works. With it **on** (we recommend it for production), a new
     user must click the link in the confirmation email before they can sign in; the app shows a
     "check your email" state. For quick local testing you may switch it off temporarily.
2. **URL Configuration**:
   - **Site URL**: `http://localhost:5173`
   - **Redirect URLs** — add both:
     - `http://localhost:5173/login` (email-confirmation links return here)
     - `http://localhost:5173/reset-password` (password-reset links return here)
   - When you deploy, add the production equivalents (e.g. `https://your-domain/login`,
     `https://your-domain/reset-password`) and update the Site URL.
3. **Passwords / Email**: minimum password length **8** (the sign-up form enforces the same rule).
   Leaked-password protection is optional.

Storage and Realtime need no manual setup — migrations `0002` and `0006` configure the `cafe-assets`
bucket, its folder policies and the `orders` Realtime publication.

---

## Step 2 — Run the migrations (in order)

For each file, click **New query**, open/paste the entire file, and press **Run** (or Ctrl/Cmd+Enter):

| Order | File | Expected result |
| --- | --- | --- |
| 1 | `supabase/migrations/0001_extensions_and_enums.sql` | Success |
| 2 | `supabase/migrations/0002_core_tables.sql` | Success |
| 3 | `supabase/migrations/0003_functions_and_triggers.sql` | Success |
| 4 | `supabase/migrations/0004_rls_policies.sql` | Success |
| 5 | `supabase/migrations/0005_rpc_functions.sql` | Success |
| 6 | `supabase/migrations/0006_storage_cafe_assets.sql` | Success |
| 7 | `supabase/migrations/0007_seed_themes.sql` | Success |

Notes:

- Run them **in order** — later files depend on tables, enums and functions created by earlier ones.
- The SQL Editor shows "Success. No rows returned" for most of them; the seed inserts 20 rows into
  `public.themes`.
- **If any file returns an error**, stop and send me the full error message (including the line). Do not
  continue with the remaining files until it is resolved.
- If you accidentally run a file twice, that is fine — every file is safe to re-run.
- `0003` creates a trigger on `auth.users` and backfills profiles for any users that already exist in
  your project (none in a fresh project).
- `0006` upserts the `cafe-assets` bucket and (re)creates four policies on `storage.objects`
  (`cafe_assets_public_read`, `cafe_assets_member_insert`, `cafe_assets_member_update`,
  `cafe_assets_member_delete`). These are the only storage policies that start with `cafe_assets_`.

---

## Step 3 — Run the verification query

Open **New query**, paste the whole of `supabase/checks/verify_phase2.sql`, and **Run**.

You should get **21 rows**, every one with `status = PASS`, covering:

| Area | Count | What it proves |
| --- | --- | --- |
| Tables | 2 | 13 tables + 6 enum types exist |
| RLS | 2 | RLS enabled on all 13 tables; each has policies |
| Grants | 5 | `anon` reads only the public catalog; no write grants for `anon`; orders/order items/loyalty ledger are RPC-only writes; `profiles.role` is not updatable through the API |
| Functions | 3 | 10 `SECURITY DEFINER` functions installed; `create_cafe` callable by `authenticated` only; internal trigger functions not callable |
| Triggers | 2 | `on_auth_user_created` on `auth.users`; the 8 guard/validation triggers |
| Indexes | 1 | partial unique index `loyalty_tx_one_earn_per_order` |
| Themes | 3 | 20 themes, 5 premium + default `coffee-house`, all token keys present |
| Storage | 2 | `cafe-assets` bucket flags and 4 folder policies |
| Realtime | 1 | `orders` is in the `supabase_realtime` publication (or no publication exists) |

Rows sort `FAIL` first so anything wrong is at the top. If you see a FAIL, copy the whole result
table (or a screenshot) and send it to me.

---

## Step 4 — Give the app its public credentials

1. In Supabase, open **Project Settings → API** (in newer dashboards **Project Settings → API Keys**).
2. Copy:
   - **Project URL** → `VITE_SUPABASE_URL` (looks like `https://<project-ref>.supabase.co`)
   - **anon / publishable key** → `VITE_SUPABASE_ANON_KEY` (a long `eyJ…` JWT or `sb_publishable_…` key)
3. In the project root, copy `.env.example` to `.env.local` and paste the two values:

   ```dotenv
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon-or-publishable-key>
   VITE_APP_URL=http://localhost:5173
   ```

4. Restart the dev server if it was running (`npm run dev` → http://localhost:5173). The
   "Connect your Supabase project" notice disappears once both values are valid.

> Only the anon/publishable key belongs here. **Never** put a `service_role` / secret key in `.env.local`
> or any `VITE_*` variable — it bypasses RLS. `.env.local` is already git-ignored.

Once this is done, tell me it is applied (the URL and anon key are safe to share with me for the API
checks) and I will run the hosted end-to-end verification listed in
[`docs/PHASE_2_SUPABASE.md`](../docs/PHASE_2_SUPABASE.md).

---

## Optional — Promote a user to super admin (SQL only)

`super_admin` and `staff` can never be self-assigned from the app. In the SQL Editor:

```sql
-- promote an existing signed-up user to super_admin (platform admin console)
update public.profiles
set role = 'super_admin'
where id = (select id from auth.users where email = 'you@example.com');
```

Sign in again (or refresh) and `/admin` opens. To grant a user a staff role on a cafe:

```sql
update public.profiles set role = 'staff'
where id = (select id from auth.users where email = 'staff@example.com');
-- then the cafe owner adds them to cafe_members in the workspace (Phase 4+)
```

Re-running the migrations will not undo role promotions.

---

## Verifying the database locally (no Supabase project needed)

```bash
npm run verify:db
```

Uses PGlite (PostgreSQL compiled to WASM) to:

1. stub the Supabase `auth`/`storage` schemas and API roles (`supabase/local/pglite-bootstrap.sql`),
2. apply all seven migrations **twice** in order,
3. run 170+ assertions covering sign-up role mapping (including forged `super_admin`), profile/cafe/customer/
   order guards, `create_cafe`, cross-tenant RLS isolation for anon / members / customers / admin,
   the loyalty ledger invariants and the `cafe-assets` folder policies,
4. run `checks/verify_phase2.sql` and require all rows to be `PASS`.

It is a regression safety net only — PGlite is not Supabase Auth or PostgREST, so the hosted
end-to-end checks in `docs/PHASE_2_SUPABASE.md` are still required before Phase 3 starts.

---

## Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| `permission denied for schema auth` / `must be owner of table users` in `0003` | Make sure you run the SQL in the Supabase **SQL Editor** (role `postgres`), not through a restricted connection. |
| `must be owner of table objects` in `0006` | Confirm you are pasting into the hosted project's SQL Editor (the `postgres` role can manage `storage.objects` policies there). Send me the full error if it persists. |
| `type "user_role" already exists` | You are not running the current `0001` file (it wraps enum creation in duplicate-safe blocks). Re-copy the file from this repository. |
| `policy "cafe_assets_..." already exists` | Same — current `0006` drops each policy before creating it. Re-copy the file. |
| Verification shows `FAIL` for Functions/Triggers | One of `0003`–`0005` did not complete. Re-run `0003`, `0004`, `0005` in order, then re-run the verification query. |
| App still shows "Connect your Supabase project" | `.env.local` is missing a value, has placeholder text, or the dev server was not restarted after editing it. |
| Sign-up says "check your email" but nothing arrives | Email confirmation is on and Supabase's built-in SMTP only delivers to team members by default. For local testing either turn **Confirm email** off (Authentication → Providers → Email) or configure custom SMTP. |
