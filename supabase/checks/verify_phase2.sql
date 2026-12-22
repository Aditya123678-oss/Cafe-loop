-- ============================================================================
-- CafeLoop · Phase 2 verification (read-only)
-- Run this in the Supabase SQL Editor AFTER migrations 0001–0007.
-- Every row should show status = PASS.
-- ============================================================================

with checks as (
  select *
  from (values
    (
      'Tables',
      'All 13 core tables exist',
      (select count(*) from pg_tables
        where schemaname = 'public'
          and tablename in ('themes','profiles','cafes','cafe_members','categories','products','customers',
                            'loyalty_settings','loyalty_rewards','orders','order_items','loyalty_transactions','subscriptions')) = 13,
      (select count(*)::text || ' / 13' from pg_tables
        where schemaname = 'public'
          and tablename in ('themes','profiles','cafes','cafe_members','categories','products','customers',
                            'loyalty_settings','loyalty_rewards','orders','order_items','loyalty_transactions','subscriptions'))
    ),
    (
      'Tables',
      'All 6 enum types exist',
      (select count(*) from pg_type t join pg_namespace n on n.oid = t.typnamespace
        where n.nspname = 'public' and t.typtype = 'e'
          and t.typname in ('user_role','cafe_role','order_status','loyalty_tx_type','subscription_plan','subscription_status')) = 6,
      (select count(*)::text || ' / 6' from pg_type t join pg_namespace n on n.oid = t.typnamespace
        where n.nspname = 'public' and t.typtype = 'e'
          and t.typname in ('user_role','cafe_role','order_status','loyalty_tx_type','subscription_plan','subscription_status'))
    ),
    (
      'RLS',
      'Row Level Security enabled on all 13 tables',
      (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind = 'r' and c.relrowsecurity
          and c.relname in ('themes','profiles','cafes','cafe_members','categories','products','customers',
                            'loyalty_settings','loyalty_rewards','orders','order_items','loyalty_transactions','subscriptions')) = 13,
      (select count(*)::text || ' / 13 tables protected' from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind = 'r' and c.relrowsecurity
          and c.relname in ('themes','profiles','cafes','cafe_members','categories','products','customers',
                            'loyalty_settings','loyalty_rewards','orders','order_items','loyalty_transactions','subscriptions'))
    ),
    (
      'RLS',
      'Every table has at least one policy',
      (select count(distinct tablename) from pg_policies
        where schemaname = 'public'
          and tablename in ('themes','profiles','cafes','cafe_members','categories','products','customers',
                            'loyalty_settings','loyalty_rewards','orders','order_items','loyalty_transactions','subscriptions')) = 13,
      (select count(distinct tablename)::text || ' tables, ' || count(*)::text || ' policies'
        from pg_policies where schemaname = 'public')
    ),
    (
      'Grants',
      'anon can read public catalog tables only',
      has_table_privilege('anon', 'public.themes', 'SELECT')
        and has_table_privilege('anon', 'public.cafes', 'SELECT')
        and has_table_privilege('anon', 'public.categories', 'SELECT')
        and has_table_privilege('anon', 'public.products', 'SELECT')
        and has_table_privilege('anon', 'public.loyalty_settings', 'SELECT')
        and has_table_privilege('anon', 'public.loyalty_rewards', 'SELECT')
        and not has_table_privilege('anon', 'public.profiles', 'SELECT')
        and not has_table_privilege('anon', 'public.cafe_members', 'SELECT')
        and not has_table_privilege('anon', 'public.customers', 'SELECT')
        and not has_table_privilege('anon', 'public.orders', 'SELECT')
        and not has_table_privilege('anon', 'public.order_items', 'SELECT')
        and not has_table_privilege('anon', 'public.loyalty_transactions', 'SELECT')
        and not has_table_privilege('anon', 'public.subscriptions', 'SELECT'),
      'anon: SELECT on themes, cafes, categories, products, loyalty_settings, loyalty_rewards; nothing else'
    ),
    (
      'Grants',
      'anon has no write privileges on any public table',
      not exists (
        select 1 from information_schema.role_table_grants
        where table_schema = 'public' and grantee = 'anon'
          and privilege_type in ('INSERT', 'UPDATE', 'DELETE', 'TRUNCATE')
      ),
      'no INSERT/UPDATE/DELETE/TRUNCATE grants for anon'
    ),
    (
      'Grants',
      'authenticated cannot insert or delete orders directly',
      not has_table_privilege('authenticated', 'public.orders', 'INSERT')
        and not has_table_privilege('authenticated', 'public.orders', 'DELETE'),
      'orders are written only through SECURITY DEFINER RPCs'
    ),
    (
      'Grants',
      'authenticated cannot write order_items or loyalty_transactions directly',
      not has_table_privilege('authenticated', 'public.order_items', 'INSERT')
        and not has_table_privilege('authenticated', 'public.order_items', 'UPDATE')
        and not has_table_privilege('authenticated', 'public.order_items', 'DELETE')
        and not has_table_privilege('authenticated', 'public.loyalty_transactions', 'INSERT')
        and not has_table_privilege('authenticated', 'public.loyalty_transactions', 'UPDATE')
        and not has_table_privilege('authenticated', 'public.loyalty_transactions', 'DELETE'),
      'order items and the points ledger are RPC-only writes'
    ),
    (
      'Grants',
      'authenticated cannot modify profiles.role',
      not has_column_privilege('authenticated', 'public.profiles', 'role', 'UPDATE')
        and not has_column_privilege('authenticated', 'public.profiles', 'id', 'UPDATE'),
      'only full_name, phone, avatar_url are updatable; SQL promotion required for roles'
    ),
    (
      'Functions',
      'Security definer helpers, RPC and validators are installed',
      (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.prosecdef
          and p.proname in ('is_super_admin','is_cafe_member','is_cafe_owner','is_cafe_active','create_cafe',
                            'handle_new_user','validate_cafe_member','validate_product_category',
                            'validate_order_item','validate_loyalty_transaction')) = 10,
      (select count(*)::text || ' / 10 SECURITY DEFINER functions'
        from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.prosecdef
          and p.proname in ('is_super_admin','is_cafe_member','is_cafe_owner','is_cafe_active','create_cafe',
                            'handle_new_user','validate_cafe_member','validate_product_category',
                            'validate_order_item','validate_loyalty_transaction'))
    ),
    (
      'Functions',
      'create_cafe is executable by authenticated, not by anon',
      case
        when exists (select 1 from pg_proc where oid = to_regprocedure('public.create_cafe(text,text,text,text,text,text,text,text,text,text,text,text)'))
        then has_function_privilege('authenticated', 'public.create_cafe(text,text,text,text,text,text,text,text,text,text,text,text)', 'execute')
             and not has_function_privilege('anon', 'public.create_cafe(text,text,text,text,text,text,text,text,text,text,text,text)', 'execute')
        else false
      end,
      'create_cafe must stay unavailable to guests'
    ),
    (
      'Functions',
      'Internal trigger functions are not callable through the API',
      case
        when exists (select 1 from pg_proc where oid = to_regprocedure('public.handle_new_user()'))
        then not has_function_privilege('authenticated', 'public.handle_new_user()', 'execute')
             and not has_function_privilege('anon', 'public.handle_new_user()', 'execute')
             and not has_function_privilege('authenticated', 'public.set_updated_at()', 'execute')
             and not has_function_privilege('authenticated', 'public.guard_order_updates()', 'execute')
        else false
      end,
      'handle_new_user, set_updated_at, guard_* are revoked from anon/authenticated'
    ),
    (
      'Triggers',
      'Sign-up trigger exists on auth.users',
      exists (
        select 1 from pg_trigger tg
        join pg_class c on c.oid = tg.tgrelid
        join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'auth' and c.relname = 'users'
          and tg.tgname = 'on_auth_user_created' and not tg.tgisinternal
      ),
      'on_auth_user_created → public.handle_new_user()'
    ),
    (
      'Triggers',
      'Guard and validation triggers are installed',
      (select count(*) from pg_trigger tg
        join pg_class c on c.oid = tg.tgrelid
        join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and not tg.tgisinternal
          and tg.tgname in ('profiles_guard_updates','cafes_guard_updates','cafe_members_validate',
                            'products_validate_category','customers_guard_writes','orders_guard_updates',
                            'order_items_validate','loyalty_transactions_validate')) = 8,
      (select count(*)::text || ' / 8 triggers'
        from pg_trigger tg join pg_class c on c.oid = tg.tgrelid join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and not tg.tgisinternal
          and tg.tgname in ('profiles_guard_updates','cafes_guard_updates','cafe_members_validate',
                            'products_validate_category','customers_guard_writes','orders_guard_updates',
                            'order_items_validate','loyalty_transactions_validate'))
    ),
    (
      'Indexes',
      'Loyalty earn-per-order unique partial index exists',
      exists (
        select 1 from pg_indexes
        where schemaname = 'public' and tablename = 'loyalty_transactions'
          and indexname = 'loyalty_tx_one_earn_per_order'
          and indexdef ilike '%UNIQUE INDEX%' and indexdef ilike '%WHERE%'
      ),
      'loyalty_tx_one_earn_per_order → double point allocation is impossible'
    ),
    (
      'Themes',
      '20 themes seeded',
      (select count(*) from public.themes) = 20,
      (select count(*)::text || ' themes' from public.themes)
    ),
    (
      'Themes',
      '5 premium themes and the default theme are present',
      (select count(*) from public.themes where is_premium) = 5
        and exists (select 1 from public.themes where id = 'coffee-house'),
      (select count(*)::text || ' premium; default coffee-house '
         || case when exists (select 1 from public.themes where id = 'coffee-house') then 'present' else 'MISSING' end
       from public.themes where is_premium)
    ),
    (
      'Themes',
      'Every theme seed carries the expected token keys',
      (select count(*) from public.themes
        where tokens ? 'background' and tokens ? 'surface' and tokens ? 'border' and tokens ? 'text'
          and tokens ? 'muted' and tokens ? 'primary' and tokens ? 'accent' and tokens ? 'chip'
          and tokens ? 'price' and tokens ? 'fontDisplay' and tokens ? 'fontBody'
          and tokens ? 'radius' and tokens ? 'headingCase') = 20,
      'background, surface, border, text, muted, primary, accent, chip, price, fonts, radius, headingCase'
    ),
    (
      'Storage',
      'cafe-assets bucket exists (public, 5 MB image limit)',
      exists (
        select 1 from storage.buckets
        where id = 'cafe-assets' and public = true and file_size_limit = 5242880
          and 'image/png' = any(allowed_mime_types) and 'image/webp' = any(allowed_mime_types)
      ),
      'bucket cafe-assets: public read, 5 MB, jpeg/png/webp/avif/gif'
    ),
    (
      'Storage',
      'cafe-assets folder policies installed (read + 3 member write policies)',
      (select count(*) from pg_policies
        where schemaname = 'storage' and tablename = 'objects'
          and policyname like 'cafe_assets_%') = 4,
      (select count(*)::text || ' / 4 policies' from pg_policies
        where schemaname = 'storage' and tablename = 'objects' and policyname like 'cafe_assets_%')
    ),
    (
      'Realtime',
      'orders is published to supabase_realtime (when the publication exists)',
      case
        when not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then true
        else exists (
          select 1 from pg_publication_tables
          where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders'
        )
      end,
      'Realtime respects the orders SELECT policies'
    )
  ) as t(area, check_name, passed, detail)
)
select
  area,
  check_name,
  case when passed then 'PASS' else 'FAIL' end as status,
  detail
from checks
order by (case when passed then 1 else 0 end), area, check_name;
