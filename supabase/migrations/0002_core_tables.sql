-- ============================================================================
-- CafeLoop · 0002 · Core tables, indexes, constraints & API grants
-- Safe to re-run.
--
-- Money is numeric (never float). Tenant-owned tables carry cafe_id so RLS
-- can be evaluated without joins where practical.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- themes (platform catalog; mirror of src/features/themes/themes.ts)
-- ----------------------------------------------------------------------------
create table if not exists public.themes (
  id          text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  name        text not null,
  tagline     text,
  category    text not null check (category in ('Minimal', 'Rustic', 'Dark', 'Elegant', 'Playful', 'Bold', 'Organic')),
  description text,
  is_premium  boolean not null default false,
  sort_order  integer not null default 0,
  tokens      jsonb not null check (jsonb_typeof(tokens) = 'object'),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- profiles (1:1 with auth.users; role is the platform-level role)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text check (full_name is null or (char_length(full_name) between 1 and 120)),
  phone      text check (phone is null or char_length(phone) <= 32),
  avatar_url text check (avatar_url is null or char_length(avatar_url) <= 2048),
  role       public.user_role not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- cafes (tenant root)
-- ----------------------------------------------------------------------------
create table if not exists public.cafes (
  id                  uuid primary key default gen_random_uuid(),
  owner_id            uuid not null references public.profiles (id) on delete restrict,
  slug                text not null check (slug ~ '^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$'),
  name                text not null check (char_length(name) between 2 and 80),
  tagline             text check (tagline is null or char_length(tagline) <= 120),
  description         text check (description is null or char_length(description) <= 2000),
  logo_url            text,
  cover_url           text,
  phone               text check (phone is null or char_length(phone) <= 32),
  email               text check (email is null or char_length(email) <= 254),
  address             text,
  city                text,
  country             text,
  currency            char(3) not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  tax_rate            numeric(5, 2) not null default 0 check (tax_rate >= 0 and tax_rate <= 100),
  timezone            text not null default 'UTC' check (char_length(timezone) between 1 and 64),
  is_active           boolean not null default true,
  accepts_orders      boolean not null default true,
  theme_id            text not null default 'coffee-house' references public.themes (id) on update cascade,
  theme_overrides     jsonb,
  subscription_plan   public.subscription_plan not null default 'starter',
  subscription_status public.subscription_status not null default 'trialing',
  trial_ends_at       timestamptz default (now() + interval '14 days'),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create unique index if not exists cafes_slug_key on public.cafes (slug);
create index if not exists cafes_owner_id_idx on public.cafes (owner_id);

-- ----------------------------------------------------------------------------
-- cafe_members (tenant membership; one user may belong to several cafes)
-- ----------------------------------------------------------------------------
create table if not exists public.cafe_members (
  cafe_id    uuid not null references public.cafes (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  role       public.cafe_role not null default 'staff',
  created_at timestamptz not null default now(),
  primary key (cafe_id, user_id)
);

create index if not exists cafe_members_user_id_idx on public.cafe_members (user_id);

-- ----------------------------------------------------------------------------
-- categories
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  cafe_id     uuid not null references public.cafes (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 80),
  description text check (description is null or char_length(description) <= 500),
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists categories_cafe_sort_idx on public.categories (cafe_id, sort_order);
create unique index if not exists categories_cafe_name_key on public.categories (cafe_id, lower(name));

-- ----------------------------------------------------------------------------
-- products
-- ----------------------------------------------------------------------------
create table if not exists public.products (
  id           uuid primary key default gen_random_uuid(),
  cafe_id      uuid not null references public.cafes (id) on delete cascade,
  category_id  uuid references public.categories (id) on delete set null,
  name         text not null check (char_length(name) between 1 and 120),
  description  text check (description is null or char_length(description) <= 1000),
  price        numeric(10, 2) not null check (price >= 0),
  image_url    text,
  is_veg       boolean not null default true,
  is_available boolean not null default true,
  is_featured  boolean not null default false,
  sort_order   integer not null default 0,
  tags         text[] not null default '{}',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists products_cafe_category_idx on public.products (cafe_id, category_id);
create index if not exists products_tags_gin_idx on public.products using gin (tags);
create index if not exists products_cafe_available_idx on public.products (cafe_id, is_available);

-- ----------------------------------------------------------------------------
-- customers (per-cafe CRM record; unique phone per cafe)
-- ----------------------------------------------------------------------------
create table if not exists public.customers (
  id             uuid primary key default gen_random_uuid(),
  cafe_id        uuid not null references public.cafes (id) on delete cascade,
  user_id        uuid references public.profiles (id) on delete set null,
  name           text not null check (char_length(name) between 1 and 120),
  phone          text not null check (char_length(phone) between 5 and 32),
  email          text check (email is null or char_length(email) <= 254),
  total_orders   integer not null default 0 check (total_orders >= 0),
  total_spent    numeric(12, 2) not null default 0 check (total_spent >= 0),
  loyalty_points integer not null default 0 check (loyalty_points >= 0),
  first_order_at timestamptz,
  last_order_at  timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (cafe_id, phone)
);

create index if not exists customers_cafe_idx on public.customers (cafe_id);
create index if not exists customers_user_idx on public.customers (user_id);

-- ----------------------------------------------------------------------------
-- loyalty_settings (one row per cafe)
-- ----------------------------------------------------------------------------
create table if not exists public.loyalty_settings (
  cafe_id                uuid primary key references public.cafes (id) on delete cascade,
  is_enabled             boolean not null default true,
  points_per_currency    numeric(8, 2) not null default 1 check (points_per_currency >= 0),
  min_order_amount       numeric(10, 2) not null default 0 check (min_order_amount >= 0),
  redeem_value_per_point numeric(8, 4) not null default 0.01 check (redeem_value_per_point >= 0),
  updated_at             timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- loyalty_rewards (catalog of redeemable perks)
-- ----------------------------------------------------------------------------
create table if not exists public.loyalty_rewards (
  id          uuid primary key default gen_random_uuid(),
  cafe_id     uuid not null references public.cafes (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 120),
  description text check (description is null or char_length(description) <= 500),
  points_cost integer not null check (points_cost > 0),
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists loyalty_rewards_cafe_active_idx on public.loyalty_rewards (cafe_id, is_active);

-- ----------------------------------------------------------------------------
-- orders
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id                 uuid primary key default gen_random_uuid(),
  cafe_id            uuid not null references public.cafes (id) on delete cascade,
  order_number       text not null check (char_length(order_number) between 1 and 20),
  customer_id        uuid references public.customers (id) on delete set null,
  customer_name      text not null default 'Guest' check (char_length(customer_name) between 1 and 120),
  customer_phone     text check (customer_phone is null or char_length(customer_phone) between 5 and 32),
  table_number       text check (table_number is null or char_length(table_number) <= 20),
  notes              text check (notes is null or char_length(notes) <= 1000),
  status             public.order_status not null default 'pending',
  subtotal           numeric(10, 2) not null default 0 check (subtotal >= 0),
  tax                numeric(10, 2) not null default 0 check (tax >= 0),
  discount           numeric(10, 2) not null default 0 check (discount >= 0),
  total              numeric(10, 2) not null default 0 check (total >= 0),
  points_earned      integer not null default 0 check (points_earned >= 0),
  points_awarded_at  timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  unique (cafe_id, order_number)
);

create index if not exists orders_cafe_created_idx on public.orders (cafe_id, created_at desc);
create index if not exists orders_cafe_status_idx on public.orders (cafe_id, status);
create index if not exists orders_customer_idx on public.orders (customer_id);

-- ----------------------------------------------------------------------------
-- order_items (price & name are snapshots so menu edits never rewrite history)
-- ----------------------------------------------------------------------------
create table if not exists public.order_items (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null references public.orders (id) on delete cascade,
  cafe_id      uuid not null references public.cafes (id) on delete cascade,
  product_id   uuid references public.products (id) on delete set null,
  product_name text not null check (char_length(product_name) between 1 and 120),
  unit_price   numeric(10, 2) not null check (unit_price >= 0),
  quantity     integer not null check (quantity > 0 and quantity <= 99),
  line_total   numeric(12, 2) generated always as ((unit_price * quantity)::numeric(12, 2)) stored,
  notes        text check (notes is null or char_length(notes) <= 300)
);

create index if not exists order_items_order_idx on public.order_items (order_id);
create index if not exists order_items_cafe_idx on public.order_items (cafe_id);
create index if not exists order_items_product_idx on public.order_items (product_id);

-- ----------------------------------------------------------------------------
-- loyalty_transactions (append-only points ledger)
-- ----------------------------------------------------------------------------
create table if not exists public.loyalty_transactions (
  id            uuid primary key default gen_random_uuid(),
  cafe_id       uuid not null references public.cafes (id) on delete cascade,
  customer_id   uuid not null references public.customers (id) on delete cascade,
  order_id      uuid references public.orders (id) on delete set null,
  type          public.loyalty_tx_type not null,
  points        integer not null check (points <> 0),
  balance_after integer not null check (balance_after >= 0),
  note          text check (note is null or char_length(note) <= 300),
  created_at    timestamptz not null default now(),
  constraint loyalty_transactions_sign_matches_type check (
    (type = 'earn' and points > 0)
    or (type = 'redeem' and points < 0)
    or (type = 'adjust')
  )
);

create index if not exists loyalty_tx_cafe_customer_idx
  on public.loyalty_transactions (cafe_id, customer_id, created_at desc);
-- Idempotency: an order can earn points at most once.
create unique index if not exists loyalty_tx_one_earn_per_order
  on public.loyalty_transactions (order_id) where (type = 'earn');

-- ----------------------------------------------------------------------------
-- subscriptions (platform billing record; one per cafe)
-- ----------------------------------------------------------------------------
create table if not exists public.subscriptions (
  id                 uuid primary key default gen_random_uuid(),
  cafe_id            uuid not null unique references public.cafes (id) on delete cascade,
  plan               public.subscription_plan not null default 'starter',
  status             public.subscription_status not null default 'trialing',
  amount             numeric(10, 2) not null default 0 check (amount >= 0),
  currency           char(3) not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  started_at         timestamptz not null default now(),
  current_period_end timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- ============================================================================
-- API grants (defense in depth: table privileges + RLS)
-- Supabase's default privileges grant ALL on new public tables to anon and
-- authenticated, so we revoke first and re-grant only what each role needs.
-- service_role is intentionally untouched (it bypasses RLS and is server-only).
-- ============================================================================
revoke all on table
  public.themes, public.profiles, public.cafes, public.cafe_members,
  public.categories, public.products, public.customers,
  public.loyalty_settings, public.loyalty_rewards,
  public.orders, public.order_items, public.loyalty_transactions, public.subscriptions
from anon, authenticated;

-- themes: read-only catalog for everyone
grant select on public.themes to anon, authenticated;

-- profiles: users read their own row (RLS) and edit only safe columns
grant select on public.profiles to authenticated;
grant update (full_name, phone, avatar_url) on public.profiles to authenticated;

-- cafes: public reads active cafes; owners update; no direct inserts (RPC only)
grant select on public.cafes to anon, authenticated;
grant update, delete on public.cafes to authenticated;

-- cafe_members: managed via RLS by cafe owners / super admins
grant select, insert, update, delete on public.cafe_members to authenticated;

-- menu: public reads; members manage
grant select on public.categories, public.products to anon, authenticated;
grant insert, update, delete on public.categories, public.products to authenticated;

-- customers: owners manage (limited columns by trigger); members/customers read
grant select, insert, update, delete on public.customers to authenticated;

-- loyalty configuration
grant select on public.loyalty_settings, public.loyalty_rewards to anon, authenticated;
grant insert, update, delete on public.loyalty_settings, public.loyalty_rewards to authenticated;

-- orders & ledger: written only through SECURITY DEFINER RPCs (no insert grants)
grant select on public.orders, public.order_items, public.loyalty_transactions to authenticated;
grant update on public.orders to authenticated;

-- subscriptions: read for owners/admin; writes for super admin via RLS
grant select, insert, update, delete on public.subscriptions to authenticated;

-- ============================================================================
-- Realtime: publish order changes (Phase 8 subscribes to these).
-- Supabase Realtime honours RLS, so subscribers only receive rows they can
-- already SELECT. No-op on a plain PostgreSQL database without the
-- supabase_realtime publication.
-- ============================================================================
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders'
    ) then
      alter publication supabase_realtime add table public.orders;
    end if;
  end if;
end $$;
