-- ============================================================================
-- CafeLoop · 0001 · Extensions & enum types
-- Safe to re-run: every statement is idempotent.
-- ============================================================================

-- gen_random_uuid() is built into PostgreSQL 13+ (Supabase runs 15/17).
-- No third-party extension is required for the schema.

do $$
begin
  create type public.user_role as enum ('super_admin', 'cafe_owner', 'staff', 'customer');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.cafe_role as enum ('owner', 'staff');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.order_status as enum ('pending', 'accepted', 'preparing', 'ready', 'completed', 'cancelled');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.loyalty_tx_type as enum ('earn', 'redeem', 'adjust');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.subscription_plan as enum ('starter', 'growth', 'scale');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.subscription_status as enum ('trialing', 'active', 'past_due', 'cancelled');
exception
  when duplicate_object then null;
end $$;
