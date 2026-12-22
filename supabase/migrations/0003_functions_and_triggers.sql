-- ============================================================================
-- CafeLoop · 0003 · Helper functions, auth triggers & integrity guards
-- Safe to re-run.
--
-- SECURITY DEFINER functions are owned by the migration runner (postgres),
-- pin search_path to '', and are explicitly granted/revoked at the bottom.
-- Guard triggers rely on `current_user`: direct PostgREST calls run as
-- `anon` / `authenticated`, while our SECURITY DEFINER RPCs and the SQL
-- editor run as the function/table owner and are therefore trusted.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Tenant / role helpers (used by RLS policies)
-- ----------------------------------------------------------------------------
create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'super_admin'
  );
$$;

create or replace function public.is_cafe_member(p_cafe_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.cafe_members m
    join public.profiles p on p.id = m.user_id
    where m.cafe_id = p_cafe_id
      and m.user_id = (select auth.uid())
      and p.role in ('cafe_owner', 'staff')
  );
$$;

create or replace function public.is_cafe_owner(p_cafe_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.cafe_members m
    join public.profiles p on p.id = m.user_id
    where m.cafe_id = p_cafe_id
      and m.user_id = (select auth.uid())
      and m.role = 'owner'
      and p.role = 'cafe_owner'
  );
$$;

create or replace function public.is_cafe_active(p_cafe_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.cafes c where c.id = p_cafe_id and c.is_active
  );
$$;

-- Safe uuid cast for storage object paths ({cafe_id}/file.png).
create or replace function public.try_uuid(p_text text)
returns uuid
language plpgsql
immutable
set search_path = ''
as $$
begin
  return p_text::uuid;
exception
  when others then
    return null;
end;
$$;

-- ----------------------------------------------------------------------------
-- updated_at maintenance
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- Auth trigger: create a profile for every new auth.users row.
-- Only 'cafe_owner' and 'customer' can be self-selected via the
-- `requested_role` metadata hint. Anything else (including 'super_admin'
-- or 'staff') falls back to 'customer'.
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_requested text := nullif(btrim(coalesce(new.raw_user_meta_data ->> 'requested_role', '')), '');
  v_full_name text := nullif(left(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 120), '');
  v_role public.user_role;
begin
  if v_requested = 'cafe_owner' then
    v_role := 'cafe_owner';
  else
    v_role := 'customer';
  end if;

  insert into public.profiles (id, full_name, role)
  values (new.id, v_full_name, v_role)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for users that already existed before this migration.
insert into public.profiles (id, full_name, role)
select
  u.id,
  nullif(left(btrim(coalesce(u.raw_user_meta_data ->> 'full_name', '')), 120), ''),
  case
    when u.raw_user_meta_data ->> 'requested_role' = 'cafe_owner' then 'cafe_owner'::public.user_role
    else 'customer'::public.user_role
  end
from auth.users u
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- Profile guard: identity and role can never be changed through the API.
-- (Role changes are an operator action performed in SQL / service role.)
-- ----------------------------------------------------------------------------
create or replace function public.guard_profile_updates()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if new.id is distinct from old.id or new.created_at is distinct from old.created_at then
      raise exception 'Profile identity fields cannot be changed.' using errcode = '42501';
    end if;
    if new.role is distinct from old.role then
      raise exception 'profiles.role can only be changed by an administrator in SQL.' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_updates on public.profiles;
create trigger profiles_guard_updates
  before update on public.profiles
  for each row execute function public.guard_profile_updates();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Cafe guard: subscription/billing and ownership columns are platform-only.
-- ----------------------------------------------------------------------------
create or replace function public.guard_cafe_updates()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') and not public.is_super_admin() then
    if new.owner_id is distinct from old.owner_id
       or new.subscription_plan is distinct from old.subscription_plan
       or new.subscription_status is distinct from old.subscription_status
       or new.trial_ends_at is distinct from old.trial_ends_at then
      raise exception 'Billing and ownership fields can only be changed by the platform.' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists cafes_guard_updates on public.cafes;
create trigger cafes_guard_updates
  before update on public.cafes
  for each row execute function public.guard_cafe_updates();

drop trigger if exists cafes_set_updated_at on public.cafes;
create trigger cafes_set_updated_at
  before update on public.cafes
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Cafe membership validation:
--  - 'owner' membership must be held by the cafe's owner_id, whose profile
--    role is cafe_owner.
--  - 'staff' membership requires a profile role of staff or cafe_owner.
-- ----------------------------------------------------------------------------
create or replace function public.validate_cafe_member()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role public.user_role;
  v_owner_id uuid;
begin
  select p.role into v_role from public.profiles p where p.id = new.user_id;
  if not found then
    raise exception 'The selected user has no profile.' using errcode = '23503';
  end if;

  if new.role = 'owner' then
    select c.owner_id into v_owner_id from public.cafes c where c.id = new.cafe_id;
    if not found then
      raise exception 'Cafe not found.' using errcode = '23503';
    end if;
    if new.user_id <> v_owner_id then
      raise exception 'Only the cafe owner can hold the owner membership.' using errcode = '42501';
    end if;
    if v_role <> 'cafe_owner' then
      raise exception 'Only cafe_owner accounts can hold the owner role.' using errcode = '42501';
    end if;
  else
    if v_role not in ('staff', 'cafe_owner') then
      raise exception 'Only staff or cafe owner accounts can be cafe members.' using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists cafe_members_validate on public.cafe_members;
create trigger cafe_members_validate
  before insert or update on public.cafe_members
  for each row execute function public.validate_cafe_member();

-- ----------------------------------------------------------------------------
-- Product guard: a product's category must belong to the same cafe.
-- ----------------------------------------------------------------------------
create or replace function public.validate_product_category()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_category_cafe uuid;
begin
  if new.category_id is not null then
    select c.cafe_id into v_category_cafe from public.categories c where c.id = new.category_id;
    if not found then
      raise exception 'Category not found.' using errcode = '23503';
    end if;
    if v_category_cafe <> new.cafe_id then
      raise exception 'Category belongs to another cafe.' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists products_validate_category on public.products;
create trigger products_validate_category
  before insert or update on public.products
  for each row execute function public.validate_product_category();

-- ----------------------------------------------------------------------------
-- Customer guard: stats, points and account links are system-managed.
-- Owners may edit name / phone / email through the API; order + loyalty RPCs
-- run as the definer owner and bypass this guard.
-- ----------------------------------------------------------------------------
create or replace function public.guard_customer_writes()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' then
      if new.total_orders <> 0
         or new.total_spent <> 0
         or new.loyalty_points <> 0
         or new.first_order_at is not null
         or new.last_order_at is not null
         or new.user_id is not null then
        raise exception 'Customer stats and account links are managed by the ordering and loyalty system.' using errcode = '42501';
      end if;
    elsif tg_op = 'UPDATE' then
      if new.cafe_id is distinct from old.cafe_id
         or new.user_id is distinct from old.user_id
         or new.total_orders is distinct from old.total_orders
         or new.total_spent is distinct from old.total_spent
         or new.loyalty_points is distinct from old.loyalty_points
         or new.first_order_at is distinct from old.first_order_at
         or new.last_order_at is distinct from old.last_order_at
         or new.created_at is distinct from old.created_at then
        raise exception 'Customer stats and account links are managed by the ordering and loyalty system.' using errcode = '42501';
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists customers_guard_writes on public.customers;
create trigger customers_guard_writes
  before insert or update on public.customers
  for each row execute function public.guard_customer_writes();

drop trigger if exists customers_set_updated_at on public.customers;
create trigger customers_set_updated_at
  before update on public.customers
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Order guard: direct API updates may only touch non-financial notes.
-- Status changes go through the workflow RPCs; totals are computed by
-- place_order. Future RPCs run as the definer owner and pass this guard.
-- ----------------------------------------------------------------------------
create or replace function public.guard_order_updates()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if new.id is distinct from old.id
       or new.cafe_id is distinct from old.cafe_id
       or new.order_number is distinct from old.order_number
       or new.customer_id is distinct from old.customer_id
       or new.customer_name is distinct from old.customer_name
       or new.customer_phone is distinct from old.customer_phone
       or new.table_number is distinct from old.table_number
       or new.status is distinct from old.status
       or new.subtotal is distinct from old.subtotal
       or new.tax is distinct from old.tax
       or new.discount is distinct from old.discount
       or new.total is distinct from old.total
       or new.points_earned is distinct from old.points_earned
       or new.points_awarded_at is distinct from old.points_awarded_at
       or new.created_at is distinct from old.created_at then
      raise exception 'Orders can only be changed through the ordering functions.' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists orders_guard_updates on public.orders;
create trigger orders_guard_updates
  before update on public.orders
  for each row execute function public.guard_order_updates();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Order item guard: item, order, product and cafe must all belong together.
-- ----------------------------------------------------------------------------
create or replace function public.validate_order_item()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_cafe uuid;
  v_product_cafe uuid;
begin
  select o.cafe_id into v_order_cafe from public.orders o where o.id = new.order_id;
  if not found then
    raise exception 'Order not found.' using errcode = '23503';
  end if;
  if v_order_cafe <> new.cafe_id then
    raise exception 'Order item cafe does not match its order.' using errcode = '42501';
  end if;

  if new.product_id is not null then
    select p.cafe_id into v_product_cafe from public.products p where p.id = new.product_id;
    if not found then
      raise exception 'Product not found.' using errcode = '23503';
    end if;
    if v_product_cafe <> new.cafe_id then
      raise exception 'Product belongs to another cafe.' using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists order_items_validate on public.order_items;
create trigger order_items_validate
  before insert or update on public.order_items
  for each row execute function public.validate_order_item();

-- ----------------------------------------------------------------------------
-- Loyalty ledger guard: customer, order and cafe must belong together.
-- ----------------------------------------------------------------------------
create or replace function public.validate_loyalty_transaction()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_customer_cafe uuid;
  v_order_cafe uuid;
begin
  select c.cafe_id into v_customer_cafe from public.customers c where c.id = new.customer_id;
  if not found then
    raise exception 'Customer not found.' using errcode = '23503';
  end if;
  if v_customer_cafe <> new.cafe_id then
    raise exception 'Customer belongs to another cafe.' using errcode = '42501';
  end if;

  if new.order_id is not null then
    select o.cafe_id into v_order_cafe from public.orders o where o.id = new.order_id;
    if not found then
      raise exception 'Order not found.' using errcode = '23503';
    end if;
    if v_order_cafe <> new.cafe_id then
      raise exception 'Order belongs to another cafe.' using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists loyalty_transactions_validate on public.loyalty_transactions;
create trigger loyalty_transactions_validate
  before insert or update on public.loyalty_transactions
  for each row execute function public.validate_loyalty_transaction();

-- ----------------------------------------------------------------------------
-- updated_at triggers on remaining tables
-- ----------------------------------------------------------------------------
drop trigger if exists themes_set_updated_at on public.themes;
create trigger themes_set_updated_at before update on public.themes
  for each row execute function public.set_updated_at();

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists loyalty_settings_set_updated_at on public.loyalty_settings;
create trigger loyalty_settings_set_updated_at before update on public.loyalty_settings
  for each row execute function public.set_updated_at();

drop trigger if exists loyalty_rewards_set_updated_at on public.loyalty_rewards;
create trigger loyalty_rewards_set_updated_at before update on public.loyalty_rewards
  for each row execute function public.set_updated_at();

drop trigger if exists subscriptions_set_updated_at on public.subscriptions;
create trigger subscriptions_set_updated_at before update on public.subscriptions
  for each row execute function public.set_updated_at();

-- ============================================================================
-- Function privileges
-- ============================================================================
-- Helpers referenced by RLS policies are callable by API roles.
revoke all on function public.is_super_admin() from public;
revoke all on function public.is_cafe_member(uuid) from public;
revoke all on function public.is_cafe_owner(uuid) from public;
revoke all on function public.is_cafe_active(uuid) from public;
revoke all on function public.try_uuid(text) from public;
grant execute on function public.is_super_admin() to anon, authenticated;
grant execute on function public.is_cafe_member(uuid) to anon, authenticated;
grant execute on function public.is_cafe_owner(uuid) to anon, authenticated;
grant execute on function public.is_cafe_active(uuid) to anon, authenticated;
grant execute on function public.try_uuid(text) to anon, authenticated;

-- Internal trigger functions are not part of the RPC surface.
revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.guard_profile_updates() from public, anon, authenticated;
revoke all on function public.guard_cafe_updates() from public, anon, authenticated;
revoke all on function public.guard_customer_writes() from public, anon, authenticated;
revoke all on function public.guard_order_updates() from public, anon, authenticated;
revoke all on function public.validate_cafe_member() from public, anon, authenticated;
revoke all on function public.validate_product_category() from public, anon, authenticated;
revoke all on function public.validate_order_item() from public, anon, authenticated;
revoke all on function public.validate_loyalty_transaction() from public, anon, authenticated;
