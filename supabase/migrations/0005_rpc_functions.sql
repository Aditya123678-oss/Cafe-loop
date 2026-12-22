-- ============================================================================
-- CafeLoop · 0005 · RPC functions
-- Safe to re-run.
--
-- Phase 2 surface: create_cafe() — the only way a cafe tenant is provisioned.
-- Later phases add their own RPC migrations:
--   Phase 6  get_public_menu()           Phase 9  complete_order(), redeem_reward(),
--   Phase 7  place_order()                         get_guest_loyalty()
--   Phase 8  update_order_status()       Phase 11 get_cafe_analytics()
--                                        Phase 12 get_platform_stats()
-- ============================================================================

create or replace function public.create_cafe(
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
)
returns public.cafes
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_name text := btrim(coalesce(p_name, ''));
  v_slug text := lower(btrim(coalesce(p_slug, '')));
  v_theme text := coalesce(nullif(btrim(p_theme_id), ''), 'coffee-house');
  v_currency text := upper(btrim(coalesce(p_currency, 'USD')));
  v_timezone text := coalesce(nullif(btrim(p_timezone), ''), 'UTC');
  v_trial_end timestamptz := now() + interval '14 days';
  v_profile public.profiles%rowtype;
  v_cafe public.cafes%rowtype;
begin
  if v_uid is null then
    raise exception 'Authentication required.' using errcode = '42501';
  end if;

  select * into v_profile from public.profiles where id = v_uid for update;
  if not found then
    raise exception 'Your profile could not be found.' using errcode = 'P0002';
  end if;

  if v_profile.role <> 'cafe_owner' then
    raise exception 'Only cafe owner accounts can create a cafe workspace.' using errcode = '42501';
  end if;

  if char_length(v_name) < 2 or char_length(v_name) > 80 then
    raise exception 'Cafe name must be between 2 and 80 characters.' using errcode = '22023';
  end if;

  if v_slug !~ '^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$' then
    raise exception 'Cafe URL must be 3-40 lowercase letters, numbers or hyphens, and cannot start or end with a hyphen.' using errcode = '22023';
  end if;

  if v_currency !~ '^[A-Z]{3}$' then
    raise exception 'Currency must be a 3-letter ISO code.' using errcode = '22023';
  end if;

  if char_length(v_timezone) > 64 then
    raise exception 'Timezone is too long.' using errcode = '22023';
  end if;

  if not exists (select 1 from public.themes t where t.id = v_theme) then
    raise exception 'Unknown theme.' using errcode = '22023';
  end if;

  if exists (select 1 from public.cafes c where c.slug = v_slug) then
    raise exception 'That cafe URL is already taken.' using errcode = '23505';
  end if;

  insert into public.cafes (
    owner_id, slug, name, tagline, description, phone, email, address, city, country,
    currency, timezone, theme_id, trial_ends_at
  )
  values (
    v_uid,
    v_slug,
    v_name,
    nullif(btrim(coalesce(p_tagline, '')), ''),
    nullif(btrim(coalesce(p_description, '')), ''),
    nullif(btrim(coalesce(p_phone, '')), ''),
    nullif(btrim(coalesce(p_email, '')), ''),
    nullif(btrim(coalesce(p_address, '')), ''),
    nullif(btrim(coalesce(p_city, '')), ''),
    nullif(btrim(coalesce(p_country, '')), ''),
    v_currency,
    v_timezone,
    v_theme,
    v_trial_end
  )
  returning * into v_cafe;

  insert into public.cafe_members (cafe_id, user_id, role)
  values (v_cafe.id, v_uid, 'owner');

  insert into public.loyalty_settings (cafe_id)
  values (v_cafe.id);

  insert into public.subscriptions (cafe_id, plan, status, amount, currency, started_at, current_period_end)
  values (v_cafe.id, v_cafe.subscription_plan, v_cafe.subscription_status, 0, v_currency, now(), v_trial_end);

  return v_cafe;
end;
$$;

-- Only signed-in users may call create_cafe; guests (anon) may not.
revoke all on function public.create_cafe(text, text, text, text, text, text, text, text, text, text, text, text) from public, anon;
grant execute on function public.create_cafe(text, text, text, text, text, text, text, text, text, text, text, text) to authenticated;
