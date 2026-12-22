-- ============================================================================
-- CafeLoop · 0004 · Row Level Security policies (strict multi-tenant isolation)
-- Safe to re-run (policies are dropped and recreated).
--
-- Role matrix
--   anon           public menu reads of active cafes only
--   customer       own profile, own customer/order/loyalty history
--   staff          member: menu CRUD, orders read/notes, customers read
--   cafe_owner     everything staff can + cafe settings, loyalty, CRM writes
--   super_admin    platform-wide read + subscription management
-- Security-definer RPCs (owned by postgres) bypass RLS for controlled writes.
-- ============================================================================

alter table public.themes              enable row level security;
alter table public.profiles            enable row level security;
alter table public.cafes               enable row level security;
alter table public.cafe_members        enable row level security;
alter table public.categories          enable row level security;
alter table public.products            enable row level security;
alter table public.customers           enable row level security;
alter table public.loyalty_settings    enable row level security;
alter table public.loyalty_rewards     enable row level security;
alter table public.orders              enable row level security;
alter table public.order_items         enable row level security;
alter table public.loyalty_transactions enable row level security;
alter table public.subscriptions       enable row level security;

-- ----------------------------------------------------------------------------
-- themes: public catalog, read-only for API roles
-- ----------------------------------------------------------------------------
drop policy if exists "themes_select_all" on public.themes;
create policy "themes_select_all" on public.themes
  for select to anon, authenticated
  using (true);

-- ----------------------------------------------------------------------------
-- profiles: own row; super admin can read all. Role changes are SQL-only.
-- ----------------------------------------------------------------------------
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or public.is_super_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- ----------------------------------------------------------------------------
-- cafes: active cafes are publicly readable; owners update; super admin manages
-- ----------------------------------------------------------------------------
drop policy if exists "cafes_select_public_or_member" on public.cafes;
create policy "cafes_select_public_or_member" on public.cafes
  for select to anon, authenticated
  using (is_active or public.is_cafe_member(id) or public.is_super_admin());

drop policy if exists "cafes_update_owner_or_admin" on public.cafes;
create policy "cafes_update_owner_or_admin" on public.cafes
  for update to authenticated
  using (public.is_cafe_owner(id) or public.is_super_admin())
  with check (public.is_cafe_owner(id) or public.is_super_admin());

drop policy if exists "cafes_delete_admin" on public.cafes;
create policy "cafes_delete_admin" on public.cafes
  for delete to authenticated
  using (public.is_super_admin());
-- No INSERT policy: cafes are created through public.create_cafe().

-- ----------------------------------------------------------------------------
-- cafe_members: staff see own row; owners see/manage staff of their cafe
-- ----------------------------------------------------------------------------
drop policy if exists "cafe_members_select" on public.cafe_members;
create policy "cafe_members_select" on public.cafe_members
  for select to authenticated
  using (
    public.is_super_admin()
    or public.is_cafe_owner(cafe_id)
    or (user_id = (select auth.uid()) and public.is_cafe_member(cafe_id))
  );

drop policy if exists "cafe_members_insert_owner_staff" on public.cafe_members;
create policy "cafe_members_insert_owner_staff" on public.cafe_members
  for insert to authenticated
  with check (public.is_cafe_owner(cafe_id) and role = 'staff');

drop policy if exists "cafe_members_update_owner_staff" on public.cafe_members;
create policy "cafe_members_update_owner_staff" on public.cafe_members
  for update to authenticated
  using (public.is_cafe_owner(cafe_id) and role = 'staff')
  with check (public.is_cafe_owner(cafe_id) and role = 'staff');

drop policy if exists "cafe_members_delete_owner_staff" on public.cafe_members;
create policy "cafe_members_delete_owner_staff" on public.cafe_members
  for delete to authenticated
  using (public.is_cafe_owner(cafe_id) and role = 'staff');

drop policy if exists "cafe_members_admin_all" on public.cafe_members;
create policy "cafe_members_admin_all" on public.cafe_members
  for all to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- categories: active rows of active cafes are public; members manage
-- ----------------------------------------------------------------------------
drop policy if exists "categories_select" on public.categories;
create policy "categories_select" on public.categories
  for select to anon, authenticated
  using (
    public.is_cafe_member(cafe_id)
    or public.is_super_admin()
    or (is_active and public.is_cafe_active(cafe_id))
  );

drop policy if exists "categories_insert_member" on public.categories;
create policy "categories_insert_member" on public.categories
  for insert to authenticated
  with check (public.is_cafe_member(cafe_id));

drop policy if exists "categories_update_member" on public.categories;
create policy "categories_update_member" on public.categories
  for update to authenticated
  using (public.is_cafe_member(cafe_id))
  with check (public.is_cafe_member(cafe_id));

drop policy if exists "categories_delete_member" on public.categories;
create policy "categories_delete_member" on public.categories
  for delete to authenticated
  using (public.is_cafe_member(cafe_id));

-- ----------------------------------------------------------------------------
-- products: available products in active categories of active cafes are public
-- ----------------------------------------------------------------------------
drop policy if exists "products_select" on public.products;
create policy "products_select" on public.products
  for select to anon, authenticated
  using (
    public.is_cafe_member(cafe_id)
    or public.is_super_admin()
    or (
      is_available
      and public.is_cafe_active(cafe_id)
      and (
        category_id is null
        or exists (
          select 1 from public.categories c
          where c.id = products.category_id and c.is_active
        )
      )
    )
  );

drop policy if exists "products_insert_member" on public.products;
create policy "products_insert_member" on public.products
  for insert to authenticated
  with check (public.is_cafe_member(cafe_id));

drop policy if exists "products_update_member" on public.products;
create policy "products_update_member" on public.products
  for update to authenticated
  using (public.is_cafe_member(cafe_id))
  with check (public.is_cafe_member(cafe_id));

drop policy if exists "products_delete_member" on public.products;
create policy "products_delete_member" on public.products
  for delete to authenticated
  using (public.is_cafe_member(cafe_id));

-- ----------------------------------------------------------------------------
-- customers: members read; owners write (stats guarded by trigger);
-- signed-in guests read their own CRM record across cafes.
-- ----------------------------------------------------------------------------
drop policy if exists "customers_select" on public.customers;
create policy "customers_select" on public.customers
  for select to authenticated
  using (
    public.is_super_admin()
    or public.is_cafe_member(cafe_id)
    or user_id = (select auth.uid())
  );

drop policy if exists "customers_insert_owner" on public.customers;
create policy "customers_insert_owner" on public.customers
  for insert to authenticated
  with check (public.is_cafe_owner(cafe_id));

drop policy if exists "customers_update_owner" on public.customers;
create policy "customers_update_owner" on public.customers
  for update to authenticated
  using (public.is_cafe_owner(cafe_id))
  with check (public.is_cafe_owner(cafe_id));

drop policy if exists "customers_delete_owner" on public.customers;
create policy "customers_delete_owner" on public.customers
  for delete to authenticated
  using (public.is_cafe_owner(cafe_id));

-- ----------------------------------------------------------------------------
-- loyalty_settings: public read when enabled for an active cafe; owner writes
-- ----------------------------------------------------------------------------
drop policy if exists "loyalty_settings_select" on public.loyalty_settings;
create policy "loyalty_settings_select" on public.loyalty_settings
  for select to anon, authenticated
  using (
    public.is_cafe_member(cafe_id)
    or public.is_super_admin()
    or (is_enabled and public.is_cafe_active(cafe_id))
  );

drop policy if exists "loyalty_settings_insert_owner" on public.loyalty_settings;
create policy "loyalty_settings_insert_owner" on public.loyalty_settings
  for insert to authenticated
  with check (public.is_cafe_owner(cafe_id));

drop policy if exists "loyalty_settings_update_owner" on public.loyalty_settings;
create policy "loyalty_settings_update_owner" on public.loyalty_settings
  for update to authenticated
  using (public.is_cafe_owner(cafe_id))
  with check (public.is_cafe_owner(cafe_id));

drop policy if exists "loyalty_settings_delete_owner" on public.loyalty_settings;
create policy "loyalty_settings_delete_owner" on public.loyalty_settings
  for delete to authenticated
  using (public.is_cafe_owner(cafe_id));

-- ----------------------------------------------------------------------------
-- loyalty_rewards: active rewards of active cafes with loyalty enabled
-- ----------------------------------------------------------------------------
drop policy if exists "loyalty_rewards_select" on public.loyalty_rewards;
create policy "loyalty_rewards_select" on public.loyalty_rewards
  for select to anon, authenticated
  using (
    public.is_cafe_member(cafe_id)
    or public.is_super_admin()
    or (
      is_active
      and public.is_cafe_active(cafe_id)
      and exists (
        select 1 from public.loyalty_settings ls
        where ls.cafe_id = loyalty_rewards.cafe_id and ls.is_enabled
      )
    )
  );

drop policy if exists "loyalty_rewards_insert_owner" on public.loyalty_rewards;
create policy "loyalty_rewards_insert_owner" on public.loyalty_rewards
  for insert to authenticated
  with check (public.is_cafe_owner(cafe_id));

drop policy if exists "loyalty_rewards_update_owner" on public.loyalty_rewards;
create policy "loyalty_rewards_update_owner" on public.loyalty_rewards
  for update to authenticated
  using (public.is_cafe_owner(cafe_id))
  with check (public.is_cafe_owner(cafe_id));

drop policy if exists "loyalty_rewards_delete_owner" on public.loyalty_rewards;
create policy "loyalty_rewards_delete_owner" on public.loyalty_rewards
  for delete to authenticated
  using (public.is_cafe_owner(cafe_id));

-- ----------------------------------------------------------------------------
-- orders: no direct inserts/deletes. Members read/update (guarded);
-- customers read their own orders; admins read all.
-- ----------------------------------------------------------------------------
drop policy if exists "orders_select" on public.orders;
create policy "orders_select" on public.orders
  for select to authenticated
  using (
    public.is_super_admin()
    or public.is_cafe_member(cafe_id)
    or exists (
      select 1 from public.customers c
      where c.id = orders.customer_id and c.user_id = (select auth.uid())
    )
  );

drop policy if exists "orders_update_member" on public.orders;
create policy "orders_update_member" on public.orders
  for update to authenticated
  using (public.is_cafe_member(cafe_id))
  with check (public.is_cafe_member(cafe_id));

-- ----------------------------------------------------------------------------
-- order_items: read follows the parent order's visibility; writes via RPCs
-- ----------------------------------------------------------------------------
drop policy if exists "order_items_select" on public.order_items;
create policy "order_items_select" on public.order_items
  for select to authenticated
  using (
    public.is_super_admin()
    or public.is_cafe_member(cafe_id)
    or exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and o.cafe_id = order_items.cafe_id
        and exists (
          select 1 from public.customers c
          where c.id = o.customer_id and c.user_id = (select auth.uid())
        )
    )
  );

-- ----------------------------------------------------------------------------
-- loyalty_transactions: append-only ledger; read by members, admins, owner
-- ----------------------------------------------------------------------------
drop policy if exists "loyalty_transactions_select" on public.loyalty_transactions;
create policy "loyalty_transactions_select" on public.loyalty_transactions
  for select to authenticated
  using (
    public.is_super_admin()
    or public.is_cafe_member(cafe_id)
    or exists (
      select 1 from public.customers c
      where c.id = loyalty_transactions.customer_id and c.user_id = (select auth.uid())
    )
  );

-- ----------------------------------------------------------------------------
-- subscriptions: owners read their own; super admin manages all
-- ----------------------------------------------------------------------------
drop policy if exists "subscriptions_select" on public.subscriptions;
create policy "subscriptions_select" on public.subscriptions
  for select to authenticated
  using (public.is_super_admin() or public.is_cafe_owner(cafe_id));

drop policy if exists "subscriptions_admin_insert" on public.subscriptions;
create policy "subscriptions_admin_insert" on public.subscriptions
  for insert to authenticated
  with check (public.is_super_admin());

drop policy if exists "subscriptions_admin_update" on public.subscriptions;
create policy "subscriptions_admin_update" on public.subscriptions
  for update to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

drop policy if exists "subscriptions_admin_delete" on public.subscriptions;
create policy "subscriptions_admin_delete" on public.subscriptions
  for delete to authenticated
  using (public.is_super_admin());
