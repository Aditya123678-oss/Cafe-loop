/**
 * Offline Phase 2 database verification (PGlite = PostgreSQL in WASM).
 *
 * Applies every migration in supabase/migrations/ (twice, to prove they are
 * re-runnable) on top of local stubs for Supabase's auth/storage schemas, then
 * exercises auth triggers, tenant provisioning, RLS isolation, column guards,
 * the loyalty idempotency index and storage folder policies.
 *
 *   npm run verify:db
 *
 * This is a local safety net. Real Supabase verification is still required
 * (see docs/PHASE_2_SUPABASE.md) because PGlite is not Supabase Auth/PostgREST.
 */
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const db = new PGlite();
let passed = 0;
const failures = [];

function ok(name) {
  passed++;
  console.log(`  \u2713 ${name}`);
}
function bad(name, detail) {
  failures.push({ name, detail });
  console.log(`  \u2717 ${name}\n      ${detail}`);
}
function expectEqual(name, actual, expected) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a === e) ok(name);
  else bad(name, `expected ${e}, received ${a}`);
}
async function rows(text, params = []) {
  return (await db.query(text, params)).rows;
}
async function one(text, params = []) {
  return (await rows(text, params))[0];
}
async function n(text, params = []) {
  const r = await one(text, params);
  return Number(r ? Object.values(r)[0] : 0);
}
async function expectError(name, fn, pattern) {
  try {
    await fn();
    bad(name, `expected error matching ${pattern} but the statement succeeded`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (pattern.test(msg)) ok(name);
    else bad(name, `expected error matching ${pattern}, received: ${msg}`);
  }
}
async function as(role, uid = null) {
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [uid ?? '']);
  if (role && role !== 'postgres') await db.exec(`set role ${role}`);
}
async function execFile(rel) {
  await db.exec(readFileSync(join(root, rel), 'utf8'));
}
const section = (title) => console.log(`\n${title}`);

// ---------------------------------------------------------------------------
// 1. Apply migrations (twice)
// ---------------------------------------------------------------------------
section('Migrations');
const migDir = join(root, 'supabase', 'migrations');
const migrations = readdirSync(migDir).filter((f) => f.endsWith('.sql')).sort();
try {
  await execFile('supabase/local/pglite-bootstrap.sql');
  for (const file of migrations) await execFile(join('supabase', 'migrations', file));
  ok(`applied ${migrations.length} migrations (${migrations[0]} … ${migrations.at(-1)})`);
  for (const file of migrations) await execFile(join('supabase', 'migrations', file));
  ok('all migrations are re-runnable (second pass succeeded)');
} catch (err) {
  bad('migration pass', err instanceof Error ? err.message : String(err));
  console.log('\nCannot continue without a clean migration pass.');
  process.exit(1);
}

// ---------------------------------------------------------------------------
// 2. Theme seed
// ---------------------------------------------------------------------------
section('Theme catalog');
const expectedThemes = [
  'modern-minimal', 'coffee-house', 'luxury-black', 'rustic-cafe', 'italian-trattoria',
  'pastel-bakery', 'vintage-coffee', 'japanese-minimal', 'modern-bistro', 'green-garden',
  'elegant-white', 'dark-roast', 'retro-diner', 'french-bakery', 'industrial-cafe',
  'warm-earth', 'nordic-cafe', 'premium-gold', 'fresh-natural', 'urban-street',
];
{
  const seedIds = (await rows('select id from public.themes order by sort_order')).map((r) => r.id);
  expectEqual('20 themes seeded in catalog order', seedIds, expectedThemes);
  expectEqual(
    'every theme token set carries the required keys',
    await n(`select count(*) from public.themes
             where tokens ? 'background' and tokens ? 'surface' and tokens ? 'text'
               and tokens ? 'primary' and tokens ? 'accent' and tokens ? 'fontDisplay'
               and tokens ? 'fontBody' and tokens ? 'radius' and tokens ? 'headingCase'`),
    20,
  );
  expectEqual('premium themes flagged', await n('select count(*) from public.themes where is_premium'), 5);
  expectEqual('default theme exists', await n("select count(*) from public.themes where id = 'coffee-house'"), 1);
}

// ---------------------------------------------------------------------------
// 3. Auth trigger, profiles & SQL-only role promotion
// ---------------------------------------------------------------------------
section('Auth trigger & profile guards');
const mkUser = async (email, meta) =>
  (await one('insert into auth.users (email, raw_user_meta_data) values ($1, $2::jsonb) returning id', [
    email,
    JSON.stringify(meta),
  ])).id;

const ownerA = await mkUser('owner.a@test.local', { full_name: 'Owner A', requested_role: 'cafe_owner' });
const ownerB = await mkUser('owner.b@test.local', { full_name: 'Owner B', requested_role: 'cafe_owner' });
const staffA = await mkUser('staff.a@test.local', { full_name: 'Staff A', requested_role: 'staff' });
const guest = await mkUser('guest@test.local', { full_name: 'Guest User', requested_role: 'customer' });
const admin = await mkUser('admin@test.local', { full_name: 'Platform Admin', requested_role: 'customer' });
const escalated = await mkUser('evil@test.local', { full_name: 'Evil', requested_role: 'super_admin' });

{
  const getRole = async (id) => (await one('select role from public.profiles where id = $1', [id])).role;
  expectEqual('cafe_owner intent creates cafe_owner profile', await getRole(ownerA), 'cafe_owner');
  expectEqual('customer intent creates customer profile', await getRole(guest), 'customer');
  expectEqual('requested_role=staff falls back to customer', await getRole(staffA), 'customer');
  expectEqual('requested_role=super_admin falls back to customer', await getRole(escalated), 'customer');
  expectEqual('full_name copied from metadata', (await one('select full_name from public.profiles where id = $1', [ownerA])).full_name, 'Owner A');

  await db.query("update public.profiles set role = 'staff' where id = $1", [staffA]);
  await db.query("update public.profiles set role = 'super_admin' where id = $1", [admin]);
  expectEqual('SQL promotion to staff works', await getRole(staffA), 'staff');
  expectEqual('SQL promotion to super_admin works', await getRole(admin), 'super_admin');

  await as('authenticated', ownerA);
  expectEqual('owner reads own profile only', (await rows('select id from public.profiles where id <> $1', [ownerA])).length, 0);
  expectEqual('owner updates own full_name', (await rows("update public.profiles set full_name = 'Owner A+' where id = $1 returning id", [ownerA])).length, 1);
  await expectError('owner cannot update own role', () => rows("update public.profiles set role = 'super_admin' where id = $1", [ownerA]), /permission denied|42501/);
  expectEqual('owner cannot update another profile', (await rows("update public.profiles set full_name = 'Hacked' where id = $1 returning id", [ownerB])).length, 0);
  expectEqual('is_super_admin() false for owner', (await one('select public.is_super_admin() as v')).v, false);

  await as('authenticated', admin);
  expectEqual('super_admin reads every profile', await n('select count(*) from public.profiles'), 6);
  expectEqual('is_super_admin() true for admin', (await one('select public.is_super_admin() as v')).v, true);
  expectEqual('super_admin sees all cafes (none yet)', await n('select count(*) from public.cafes'), 0);
}

// ---------------------------------------------------------------------------
// 4. create_cafe RPC & tenant provisioning
// ---------------------------------------------------------------------------
section('create_cafe RPC');
let cafeA;
let cafeB;
{
  await as('authenticated', ownerA);
  const created = await one("select * from public.create_cafe('Brew Bloom', 'brew-bloom')");
  cafeA = created.id;
  expectEqual('owner creates cafe; defaults applied', [created.slug, created.theme_id, created.subscription_plan, created.subscription_status, created.currency, Number(created.tax_rate)], ['brew-bloom', 'coffee-house', 'starter', 'trialing', 'USD', 0]);
  expectEqual('trial_ends_at set', Boolean(created.trial_ends_at), true);
  expectEqual('owner membership created', await n("select count(*) from public.cafe_members where cafe_id = $1 and user_id = $2 and role = 'owner'", [cafeA, ownerA]), 1);
  expectEqual('default loyalty settings created', await n('select count(*) from public.loyalty_settings where cafe_id = $1', [cafeA]), 1);
  expectEqual('trial subscription row created', await n("select count(*) from public.subscriptions where cafe_id = $1 and plan = 'starter' and status = 'trialing'", [cafeA]), 1);

  await expectError('duplicate slug rejected', () => rows("select * from public.create_cafe('Another', 'brew-bloom')"), /already taken|23505/i);
  await expectError('invalid slug rejected', () => rows("select * from public.create_cafe('Bad Slug', '-bad-')"), /Cafe URL/i);
  await expectError('short name rejected', () => rows("select * from public.create_cafe('A', 'valid-slug')"), /between 2 and 80/i);
  await expectError('unknown theme rejected', () => rows("select * from public.create_cafe('Theme Test', 'theme-test', 'nope')"), /Unknown theme/i);

  await as('authenticated', ownerB);
  cafeB = (await one("select id from public.create_cafe('Second Cafe', 'second-cafe', 'luxury-black')")).id;
  expectEqual('second tenant created', Boolean(cafeB) && cafeB !== cafeA, true);

  await as('authenticated', guest);
  await expectError('customer cannot call create_cafe', () => rows("select * from public.create_cafe('Guest Cafe', 'guest-cafe')"), /Only cafe owner accounts/i);
  await as('authenticated', null);
  await expectError('authenticated without JWT sub rejected', () => rows("select * from public.create_cafe('Ghost Cafe', 'ghost-cafe')"), /Authentication required/i);
  await as('anon');
  await expectError('anon cannot execute create_cafe', () => rows("select * from public.create_cafe('Anon Cafe', 'anon-cafe')"), /permission denied|42501/);

  // ownerA adds staffA as staff of cafe A through the API.
  await as('authenticated', ownerA);
  expectEqual('owner adds staff member', (await rows("insert into public.cafe_members (cafe_id, user_id, role) values ($1, $2, 'staff') returning user_id", [cafeA, staffA])).length, 1);
  await expectError('owner cannot add a customer as staff', () => rows("insert into public.cafe_members (cafe_id, user_id, role) values ($1, $2, 'staff')", [cafeA, guest]), /Only staff or cafe owner/i);
  await expectError('owner cannot grant owner membership', () => rows("insert into public.cafe_members (cafe_id, user_id, role) values ($1, $2, 'owner')", [cafeA, staffA]), /Only the cafe owner|row-level security|42501/);
}

// ---------------------------------------------------------------------------
// 5. Cafes: public read, owner update guard, admin powers
// ---------------------------------------------------------------------------
section('Cafes');
{
  await as('anon');
  expectEqual('anon sees both active cafes', await n('select count(*) from public.cafes where id in ($1, $2)', [cafeA, cafeB]), 2);

  await as('authenticated', ownerA);
  expectEqual('owner updates own cafe', (await rows("update public.cafes set name = 'Brew Bloom Roasters' where id = $1 returning id", [cafeA])).length, 1);
  expectEqual('owner cannot update another cafe', (await rows("update public.cafes set name = 'Hijacked' where id = $1 returning id", [cafeB])).length, 0);
  await expectError('owner cannot change subscription plan', () => rows("update public.cafes set subscription_plan = 'scale' where id = $1", [cafeA]), /Billing and ownership|42501/);
  await expectError('owner cannot change owner_id', () => rows('update public.cafes set owner_id = $2 where id = $1', [cafeA, ownerB]), /Billing and ownership|42501/);

  await as('authenticated', ownerB);
  expectEqual('owner can deactivate own cafe', (await rows('update public.cafes set is_active = false where id = $1 returning id', [cafeB])).length, 1);
  await as('anon');
  expectEqual('inactive cafe hidden from anon', await n('select count(*) from public.cafes where id in ($1, $2)', [cafeA, cafeB]), 1);
  await as('authenticated', ownerA);
  expectEqual('inactive cafe hidden from other owners', await n('select count(*) from public.cafes where id = $1', [cafeB]), 0);
  await as('authenticated', ownerB);
  expectEqual('owner still sees own inactive cafe', await n('select count(*) from public.cafes where id = $1', [cafeB]), 1);
  expectEqual('owner reactivates own cafe', (await rows('update public.cafes set is_active = true where id = $1 returning id', [cafeB])).length, 1);

  await as('authenticated', admin);
  expectEqual('super_admin sees both cafes', await n('select count(*) from public.cafes where id in ($1, $2)', [cafeA, cafeB]), 2);
  expectEqual('super_admin updates billing status', (await rows("update public.cafes set subscription_status = 'active' where id = $1 returning id", [cafeB])).length, 1);
  await as('authenticated', guest);
  await expectError('customer cannot create a cafe directly', () => rows("insert into public.cafes (owner_id, slug, name) values ($1, 'direct-cafe', 'Direct Cafe')", [guest]), /permission denied|42501/);
}

// ---------------------------------------------------------------------------
// 6. Cafe members
// ---------------------------------------------------------------------------
section('Cafe membership');
{
  await as('authenticated', ownerA);
  expectEqual('owner sees all members of own cafe', await n('select count(*) from public.cafe_members where cafe_id = $1', [cafeA]), 2);
  expectEqual('owner cannot see other cafe members', await n('select count(*) from public.cafe_members where cafe_id = $1', [cafeB]), 0);
  expectEqual('owner updates staff membership', (await rows("update public.cafe_members set role = 'staff' where cafe_id = $1 and user_id = $2 returning user_id", [cafeA, staffA])).length, 1);
  await expectError('owner cannot promote staff to owner', () => rows("update public.cafe_members set role = 'owner' where cafe_id = $1 and user_id = $2", [cafeA, staffA]), /Only the cafe owner|row-level security|42501/);
  expectEqual('owner cannot remove own owner membership', (await rows('delete from public.cafe_members where cafe_id = $1 and user_id = $2 returning user_id', [cafeA, ownerA])).length, 0);

  await as('authenticated', staffA);
  expectEqual('staff sees only own membership row', (await rows('select user_id from public.cafe_members')).map((r) => r.user_id), [staffA]);
  expectEqual('staff sees own cafe as member', (await one('select public.is_cafe_member($1) as m, public.is_cafe_owner($1) as o', [cafeA])).m, true);
  expectEqual('staff is not an owner', (await one('select public.is_cafe_owner($1) as o', [cafeA])).o, false);
  await expectError('staff cannot add members to another cafe', () => rows("insert into public.cafe_members (cafe_id, user_id, role) values ($1, $2, 'staff')", [cafeB, staffA]), /row-level security|42501/);

  await as('authenticated', ownerB);
  expectEqual('other owner sees only own membership', (await rows('select user_id from public.cafe_members')).map((r) => r.user_id), [ownerB]);
  await as('authenticated', admin);
  expectEqual('super_admin sees all memberships', await n('select count(*) from public.cafe_members'), 3);
}

// ---------------------------------------------------------------------------
// 7. Categories & products
// ---------------------------------------------------------------------------
section('Menu (categories & products)');
await as('postgres');
const catA1 = (await db.query("insert into public.categories (cafe_id, name, sort_order) values ($1, 'Coffee', 1) returning id", [cafeA])).rows[0].id;
const catAHidden = (await db.query("insert into public.categories (cafe_id, name, sort_order, is_active) values ($1, 'Hidden', 9, false) returning id", [cafeA])).rows[0].id;
const catB1 = (await db.query("insert into public.categories (cafe_id, name, sort_order) values ($1, 'Drinks', 1) returning id", [cafeB])).rows[0].id;
const catBHidden = (await db.query("insert into public.categories (cafe_id, name, sort_order, is_active) values ($1, 'Secret', 9, false) returning id", [cafeB])).rows[0].id;
let catA2;
let prodA1;
let prodAHidden;
let prodAHiddenCat;
let prodA2;
let prodB1;
let prodBHidden;
{
  await as('authenticated', ownerA);
  await expectError('owner cannot create a category in another cafe', () => rows("insert into public.categories (cafe_id, name) values ($1, 'Intruder') returning id", [cafeB]), /row-level security|42501/);
  expectEqual('owner updates own category', (await rows("update public.categories set description = 'Espresso bar' where id = $1 returning id", [catA1])).length, 1);
  expectEqual('owner cannot update another cafe category', (await rows("update public.categories set name = 'Hacked' where id = $1 returning id", [catB1])).length, 0);

  prodA1 = (await one("insert into public.products (cafe_id, category_id, name, price) values ($1, $2, 'Cappuccino', 4.50) returning id", [cafeA, catA1])).id;
  prodAHidden = (await one("insert into public.products (cafe_id, category_id, name, price, is_available) values ($1, $2, 'Sold Out', 3.00, false) returning id", [cafeA, catA1])).id;
  prodAHiddenCat = (await one("insert into public.products (cafe_id, category_id, name, price) values ($1, $2, 'Hidden Cat Item', 5.00) returning id", [cafeA, catAHidden])).id;
  await expectError('product category must belong to the same cafe', () => rows("insert into public.products (cafe_id, category_id, name, price) values ($1, $2, 'Wrong Cat', 2.00)", [cafeA, catB1]), /another cafe|42501/);
  await expectError('negative price rejected', () => rows("insert into public.products (cafe_id, name, price) values ($1, 'Bad', -1)", [cafeA]), /check constraint|23514/);

  await as('authenticated', staffA);
  catA2 = (await one("insert into public.categories (cafe_id, name, sort_order) values ($1, 'Bakery', 2) returning id", [cafeA])).id;
  prodA2 = (await one("insert into public.products (cafe_id, category_id, name, price) values ($1, $2, 'Croissant', 3.25) returning id", [cafeA, catA2])).id;
  ok('staff can create categories and products in own cafe');
  await expectError('staff cannot create products in another cafe', () => rows("insert into public.products (cafe_id, name, price) values ($1, 'Intruder', 1)", [cafeB]), /row-level security|42501/);

  await as('authenticated', ownerB);
  prodB1 = (await one("insert into public.products (cafe_id, category_id, name, price) values ($1, $2, 'Cafe B Special', 12.00) returning id", [cafeB, catB1])).id;
  prodBHidden = (await one("insert into public.products (cafe_id, category_id, name, price, is_available) values ($1, $2, 'B Secret Item', 7.00, false) returning id", [cafeB, catB1])).id;

  await as('authenticated', guest);
  await expectError('customer cannot create products', () => rows("insert into public.products (cafe_id, name, price) values ($1, 'Hack', 0)", [cafeA]), /row-level security|42501/);

  await as('authenticated', ownerA);
  expectEqual('owner cannot update another cafe product', (await rows('update public.products set price = 0.01 where id = $1 returning id', [prodB1])).length, 0);
  expectEqual('owner cannot delete another cafe product', (await rows('delete from public.products where id = $1 returning id', [prodB1])).length, 0);

  await as('anon');
  const publicCats = (await rows('select id from public.categories where cafe_id in ($1, $2)', [cafeA, cafeB])).map((r) => r.id);
  expectEqual('anon sees only active categories', [publicCats.includes(catA1), publicCats.includes(catA2), publicCats.includes(catB1), publicCats.includes(catAHidden), publicCats.includes(catBHidden)], [true, true, true, false, false]);
  const publicProds = (await rows('select id from public.products where cafe_id in ($1, $2)', [cafeA, cafeB])).map((r) => r.id);
  expectEqual('anon sees only available products in active categories', [publicProds.includes(prodA1), publicProds.includes(prodA2), publicProds.includes(prodB1), publicProds.includes(prodAHidden), publicProds.includes(prodAHiddenCat), publicProds.includes(prodBHidden)], [true, true, true, false, false, false]);

  await as('authenticated', ownerB);
  await db.query('update public.cafes set is_active = false where id = $1', [cafeB]);
  await as('anon');
  expectEqual('inactive cafe hides its products from anon', await n('select count(*) from public.products where cafe_id = $1', [cafeB]), 0);
  expectEqual('inactive cafe hides its categories from anon', await n('select count(*) from public.categories where cafe_id = $1', [cafeB]), 0);
  await as('authenticated', ownerB);
  expectEqual('owner still sees own unavailable products', await n('select count(*) from public.products where cafe_id = $1', [cafeB]), 2);
  expectEqual('owner still sees own hidden categories', await n('select count(*) from public.categories where cafe_id = $1', [cafeB]), 2);
  await db.query('update public.cafes set is_active = true where id = $1', [cafeB]);
  await as('authenticated', staffA);
  expectEqual('other cafe unavailable product stays private', await n('select count(*) from public.products where id = $1', [prodBHidden]), 0);
}

// ---------------------------------------------------------------------------
// 8. Customers
// ---------------------------------------------------------------------------
section('Customers');
let custA1;
let custA2;
let custB1;
{
  await as('authenticated', ownerA);
  custA1 = (await one("insert into public.customers (cafe_id, name, phone, email) values ($1, 'Asha', '9000000001', 'asha@test.local') returning id", [cafeA])).id;
  custA2 = (await one("insert into public.customers (cafe_id, name, phone) values ($1, 'Walk In', '9000000003') returning id", [cafeA])).id;
  await expectError('owner cannot seed loyalty points on insert', () => rows("insert into public.customers (cafe_id, name, phone, loyalty_points) values ($1, 'Cheater', '9000000099', 500)", [cafeA]), /ordering and loyalty|42501/);

  await as('authenticated', ownerB);
  custB1 = (await one("insert into public.customers (cafe_id, name, phone) values ($1, 'Ravi', '9000000002') returning id", [cafeB])).id;

  await as('authenticated', ownerA);
  expectEqual('owner edits customer profile fields', (await rows("update public.customers set name = 'Asha R' where id = $1 returning id", [custA1])).length, 1);
  await expectError('owner cannot directly edit loyalty points', () => rows('update public.customers set loyalty_points = 999 where id = $1', [custA1]), /ordering and loyalty|42501/);
  await expectError('owner cannot move a customer to another cafe', () => rows('update public.customers set cafe_id = $2 where id = $1', [custA1, cafeB]), /ordering and loyalty|42501/);
  expectEqual('owner cannot see other cafe customers', await n('select count(*) from public.customers where id = $1', [custB1]), 0);
  expectEqual('owner cannot delete other cafe customers', (await rows('delete from public.customers where id = $1 returning id', [custB1])).length, 0);

  await as('authenticated', staffA);
  expectEqual('staff reads own cafe customers', await n('select count(*) from public.customers where cafe_id = $1', [cafeA]), 2);
  await expectError('staff cannot create customers', () => rows("insert into public.customers (cafe_id, name, phone) values ($1, 'Staff Added', '9000000004')", [cafeA]), /row-level security|42501/);
  expectEqual('staff cannot edit customers', (await rows("update public.customers set name = 'Staff Edit' where id = $1 returning id", [custA1])).length, 0);

  // Link two CRM records to the signed-in guest account (as the system would).
  await as('postgres');
  await db.query("update public.customers set user_id = $2, total_orders = 3, total_spent = 25.50, loyalty_points = 42 where id = $1", [custA1, guest]);
  await db.query('update public.customers set user_id = $2, total_orders = 1, total_spent = 12.00, loyalty_points = 5 where id = $1', [custB1, guest]);

  await as('authenticated', guest);
  expectEqual('guest sees only own customer records across cafes', await n('select count(*) from public.customers where cafe_id in ($1, $2)', [cafeA, cafeB]), 2);
  expectEqual('guest does not see other customers', await n('select count(*) from public.customers where id = $1', [custA2]), 0);
  expectEqual('guest cannot edit own customer record', (await rows("update public.customers set name = 'Guest Edit' where id = $1 returning id", [custA1])).length, 0);
  await expectError('guest cannot create customer records', () => rows("insert into public.customers (cafe_id, name, phone) values ($1, 'Guest', '9000000005')", [cafeA]), /row-level security|42501/);
}

// ---------------------------------------------------------------------------
// 9. Loyalty settings & rewards
// ---------------------------------------------------------------------------
section('Loyalty configuration');
let rewardA;
let rewardBActive;
let rewardBHidden;
{
  await as('authenticated', ownerA);
  expectEqual('owner updates own loyalty settings', (await rows('update public.loyalty_settings set points_per_currency = 2 where cafe_id = $1 returning cafe_id', [cafeA])).length, 1);
  expectEqual('owner cannot update another cafe loyalty settings', (await rows('update public.loyalty_settings set points_per_currency = 99 where cafe_id = $1 returning cafe_id', [cafeB])).length, 0);
  rewardA = (await one("insert into public.loyalty_rewards (cafe_id, name, points_cost) values ($1, 'Free Coffee', 100) returning id", [cafeA])).id;
  await expectError('reward cost must be positive', () => rows("insert into public.loyalty_rewards (cafe_id, name, points_cost) values ($1, 'Bad', 0)", [cafeA]), /check constraint|23514/);
  await expectError('owner cannot add rewards to another cafe', () => rows("insert into public.loyalty_rewards (cafe_id, name, points_cost) values ($1, 'Intruder', 10)", [cafeB]), /row-level security|42501/);

  await as('authenticated', staffA);
  expectEqual('staff cannot update loyalty settings', (await rows('update public.loyalty_settings set points_per_currency = 7 where cafe_id = $1 returning cafe_id', [cafeA])).length, 0);
  await expectError('staff cannot add rewards', () => rows("insert into public.loyalty_rewards (cafe_id, name, points_cost) values ($1, 'Staff Reward', 10)", [cafeA]), /row-level security|42501/);

  await as('authenticated', ownerB);
  rewardBActive = (await one("insert into public.loyalty_rewards (cafe_id, name, points_cost) values ($1, 'B Active', 50) returning id", [cafeB])).id;
  rewardBHidden = (await one("insert into public.loyalty_rewards (cafe_id, name, points_cost, is_active) values ($1, 'B Hidden', 20, false) returning id", [cafeB])).id;
  await db.query('update public.loyalty_settings set is_enabled = false where cafe_id = $1', [cafeB]);

  await as('anon');
  expectEqual('disabled loyalty settings hidden from anon', await n('select count(*) from public.loyalty_settings where cafe_id in ($1, $2)', [cafeA, cafeB]), 1);
  const rewardsAnon = (await rows('select id from public.loyalty_rewards where cafe_id in ($1, $2)', [cafeA, cafeB])).map((r) => r.id);
  expectEqual('anon sees active rewards only where loyalty is enabled', [rewardsAnon.includes(rewardA), rewardsAnon.includes(rewardBActive), rewardsAnon.includes(rewardBHidden)], [true, false, false]);

  await as('authenticated', ownerB);
  await db.query('update public.loyalty_settings set is_enabled = true where cafe_id = $1', [cafeB]);
  await as('anon');
  const rewardsAnon2 = (await rows('select id from public.loyalty_rewards where cafe_id = $1', [cafeB])).map((r) => r.id);
  expectEqual('re-enabling loyalty exposes active rewards only', [rewardsAnon2.includes(rewardBActive), rewardsAnon2.includes(rewardBHidden)], [true, false]);

  await as('authenticated', ownerA);
  await db.query('update public.loyalty_settings set is_enabled = false where cafe_id = $1', [cafeA]);
  await as('anon');
  expectEqual('disabling loyalty hides its rewards from anon', await n('select count(*) from public.loyalty_rewards where id = $1', [rewardA]), 0);
  await as('authenticated', ownerA);
  expectEqual('owner still sees own rewards while disabled', await n('select count(*) from public.loyalty_rewards where id = $1', [rewardA]), 1);
  await db.query('update public.loyalty_settings set is_enabled = true where cafe_id = $1', [cafeA]);
}

// ---------------------------------------------------------------------------
// 10. Orders & order items
// ---------------------------------------------------------------------------
section('Orders & order items');
let ordA1;
let ordA2;
let ordB1;
let itemA1;
let itemA2;
let itemB1;
{
  await as('postgres');
  ordA1 = (await one("insert into public.orders (cafe_id, order_number, customer_id, customer_name, customer_phone, table_number, subtotal, tax, total) values ($1, '1001', $2, 'Asha R', '9000000001', '6', 9.00, 0.45, 9.45) returning id", [cafeA, custA1])).id;
  ordA2 = (await one("insert into public.orders (cafe_id, order_number, customer_name, status, subtotal, tax, total) values ($1, '1002', 'Walk-in', 'completed', 4.50, 0, 4.50) returning id", [cafeA])).id;
  ordB1 = (await one("insert into public.orders (cafe_id, order_number, customer_id, customer_name, customer_phone, subtotal, total) values ($1, '2001', $2, 'Ravi', '9000000002', 12.00, 12.00) returning id", [cafeB, custB1])).id;
  await expectError('order numbers are unique per cafe', () => rows("insert into public.orders (cafe_id, order_number, customer_name) values ($1, '1001', 'Dup')", [cafeA]), /duplicate key|23505/);

  itemA1 = (await one("insert into public.order_items (order_id, cafe_id, product_id, product_name, unit_price, quantity) values ($1, $2, $3, 'Cappuccino', 4.50, 2) returning id, line_total", [ordA1, cafeA, prodA1]));
  expectEqual('line_total is a generated column (unit_price × quantity)', Number(itemA1.line_total), 9);
  itemA2 = (await one("insert into public.order_items (order_id, cafe_id, product_id, product_name, unit_price, quantity) values ($1, $2, $3, 'Cappuccino', 4.50, 1) returning id", [ordA2, cafeA, prodA1])).id;
  itemB1 = (await one("insert into public.order_items (order_id, cafe_id, product_id, product_name, unit_price, quantity) values ($1, $2, $3, 'Cafe B Special', 12.00, 1) returning id", [ordB1, cafeB, prodB1])).id;
  await expectError('order item cafe must match the order', () => rows("insert into public.order_items (order_id, cafe_id, product_id, product_name, unit_price, quantity) values ($1, $2, $3, 'Cross', 1.00, 1)", [ordA1, cafeB, prodB1]), /does not match its order|42501/);
  await expectError('order item product must belong to the order cafe', () => rows("insert into public.order_items (order_id, cafe_id, product_id, product_name, unit_price, quantity) values ($1, $2, $3, 'Cross', 1.00, 1)", [ordA1, cafeA, prodB1]), /another cafe|42501/);
  await expectError('quantity must be positive', () => rows("insert into public.order_items (order_id, cafe_id, product_name, unit_price, quantity) values ($1, $2, 'Zero', 1.00, 0)", [ordA1, cafeA]), /check constraint|23514/);

  await as('authenticated', ownerA);
  expectEqual('ownerA sees only own cafe orders', (await rows('select id from public.orders where id in ($1, $2, $3)', [ordA1, ordA2, ordB1])).map((r) => r.id).sort(), [ordA1, ordA2].sort());
  expectEqual('ownerA sees only own cafe order items', await n('select count(*) from public.order_items where id in ($1, $2, $3)', [itemA1.id, itemA2, itemB1]), 2);
  expectEqual('owner updates non-financial order notes', (await rows("update public.orders set notes = 'Less ice' where id = $1 returning id", [ordA1])).length, 1);
  await expectError('owner cannot change order status directly', () => rows("update public.orders set status = 'accepted' where id = $1", [ordA1]), /ordering functions|42501/);
  await expectError('owner cannot change order totals', () => rows('update public.orders set total = 0 where id = $1', [ordA1]), /ordering functions|42501/);
  await expectError('owner cannot reassign order customer', () => rows('update public.orders set customer_id = null where id = $1', [ordA1]), /ordering functions|42501/);
  expectEqual('owner cannot update another cafe order', (await rows("update public.orders set notes = 'Hacked' where id = $1 returning id", [ordB1])).length, 0);
  await expectError('owner cannot insert orders directly', () => rows("insert into public.orders (cafe_id, order_number, customer_name) values ($1, '9999', 'Direct')", [cafeA]), /permission denied|42501/);
  await expectError('owner cannot insert order items directly', () => rows("insert into public.order_items (order_id, cafe_id, product_name, unit_price, quantity) values ($1, $2, 'Direct', 1, 1)", [ordA1, cafeA]), /permission denied|42501/);
  await expectError('owner cannot delete orders', () => rows('delete from public.orders where id = $1', [ordA1]), /permission denied|42501/);

  await as('authenticated', staffA);
  expectEqual('staff reads own cafe orders', await n('select count(*) from public.orders where cafe_id = $1', [cafeA]), 2);
  await expectError('staff cannot change order status directly', () => rows("update public.orders set status = 'preparing' where id = $1", [ordA1]), /ordering functions|42501/);

  await as('authenticated', ownerB);
  expectEqual('ownerB sees only own order', (await rows('select id from public.orders where id in ($1, $2, $3)', [ordA1, ordA2, ordB1])).map((r) => r.id), [ordB1]);
  expectEqual('ownerB sees only own order items', (await rows('select id from public.order_items where id in ($1, $2, $3)', [itemA1.id, itemA2, itemB1])).map((r) => r.id), [itemB1]);

  await as('authenticated', guest);
  expectEqual('guest sees own orders across cafes only', (await rows('select id from public.orders where id in ($1, $2, $3)', [ordA1, ordA2, ordB1])).map((r) => r.id).sort(), [ordA1, ordB1].sort());
  expectEqual('guest sees order items of own orders only', (await rows('select id from public.order_items where id in ($1, $2, $3)', [itemA1.id, itemA2, itemB1])).map((r) => r.id).sort(), [itemA1.id, itemB1].sort());

  await as('authenticated', admin);
  expectEqual('super_admin reads all orders', await n('select count(*) from public.orders where id in ($1, $2, $3)', [ordA1, ordA2, ordB1]), 3);
  expectEqual('super_admin reads all order items', await n('select count(*) from public.order_items where id in ($1, $2, $3)', [itemA1.id, itemA2, itemB1]), 3);
}

// ---------------------------------------------------------------------------
// 11. Loyalty ledger
// ---------------------------------------------------------------------------
section('Loyalty ledger');
let letA1;
let letB1;
{
  await as('postgres');
  letA1 = (await one("insert into public.loyalty_transactions (cafe_id, customer_id, order_id, type, points, balance_after, note) values ($1, $2, $3, 'earn', 9, 51, 'Order 1001') returning id", [cafeA, custA1, ordA1])).id;
  await one("insert into public.loyalty_transactions (cafe_id, customer_id, type, points, balance_after, note) values ($1, $2, 'redeem', -5, 46, 'Redeemed') returning id", [cafeA, custA1]);
  letB1 = (await one("insert into public.loyalty_transactions (cafe_id, customer_id, order_id, type, points, balance_after) values ($1, $2, $3, 'earn', 12, 17) returning id", [cafeB, custB1, ordB1])).id;

  await expectError('an order can earn points only once (unique partial index)', () => rows("insert into public.loyalty_transactions (cafe_id, customer_id, order_id, type, points, balance_after) values ($1, $2, $3, 'earn', 9, 60)", [cafeA, custA1, ordA1]), /duplicate key|23505/);
  await expectError('earn must be positive', () => rows("insert into public.loyalty_transactions (cafe_id, customer_id, type, points, balance_after) values ($1, $2, 'earn', -1, 10)", [cafeA, custA1]), /check constraint|23514/);
  await expectError('redeem must be negative', () => rows("insert into public.loyalty_transactions (cafe_id, customer_id, type, points, balance_after) values ($1, $2, 'redeem', 5, 10)", [cafeA, custA1]), /check constraint|23514/);
  await expectError('balance cannot go negative', () => rows("insert into public.loyalty_transactions (cafe_id, customer_id, type, points, balance_after) values ($1, $2, 'redeem', -999, -1)", [cafeA, custA1]), /check constraint|23514/);
  await expectError('ledger customer must belong to the same cafe', () => rows("insert into public.loyalty_transactions (cafe_id, customer_id, type, points, balance_after) values ($1, $2, 'adjust', 5, 50)", [cafeA, custB1]), /another cafe|42501/);
  await expectError('ledger order must belong to the same cafe', () => rows("insert into public.loyalty_transactions (cafe_id, customer_id, order_id, type, points, balance_after) values ($1, $2, $3, 'earn', 5, 50)", [cafeA, custA1, ordB1]), /another cafe|42501/);

  await as('authenticated', ownerA);
  expectEqual('ownerA sees only own cafe ledger', (await rows('select id from public.loyalty_transactions where id in ($1, $2)', [letA1, letB1])).map((r) => r.id), [letA1]);
  await expectError('owner cannot insert ledger rows directly', () => rows("insert into public.loyalty_transactions (cafe_id, customer_id, type, points, balance_after) values ($1, $2, 'adjust', 5, 60)", [cafeA, custA1]), /permission denied|42501/);

  await as('authenticated', staffA);
  expectEqual('staff reads own cafe ledger', await n('select count(*) from public.loyalty_transactions where cafe_id = $1', [cafeA]), 2);

  await as('authenticated', ownerB);
  expectEqual('ownerB sees only own cafe ledger', (await rows('select id from public.loyalty_transactions where id in ($1, $2)', [letA1, letB1])).map((r) => r.id), [letB1]);

  await as('authenticated', guest);
  expectEqual('guest sees own ledger across cafes', await n('select count(*) from public.loyalty_transactions where id in ($1, $2) or (customer_id = $3 and type = $4)', [letA1, letB1, custA1, 'redeem']), 3);
  await expectError('guest cannot modify ledger rows', () => rows('update public.loyalty_transactions set points = 999 where id = $1', [letA1]), /permission denied|42501/);
  await expectError('guest cannot insert ledger rows', () => rows("insert into public.loyalty_transactions (cafe_id, customer_id, type, points, balance_after) values ($1, $2, 'adjust', 500, 551)", [cafeA, custA1]), /permission denied|42501/);

  await as('authenticated', admin);
  expectEqual('super_admin reads all ledger rows', await n('select count(*) from public.loyalty_transactions where id in ($1, $2)', [letA1, letB1]), 2);
}

// ---------------------------------------------------------------------------
// 12. Subscriptions
// ---------------------------------------------------------------------------
section('Subscriptions');
{
  await as('authenticated', ownerA);
  expectEqual('owner reads only own subscription', (await rows('select cafe_id from public.subscriptions')).map((r) => r.cafe_id), [cafeA]);
  expectEqual('owner cannot edit own subscription', (await rows("update public.subscriptions set plan = 'scale' where cafe_id = $1 returning id", [cafeA])).length, 0);
  await expectError('owner cannot insert subscription rows', () => rows("insert into public.subscriptions (cafe_id, plan, status) values ($1, 'scale', 'active') returning id", [cafeA]), /row-level security|42501|duplicate key/);

  await as('authenticated', staffA);
  expectEqual('staff cannot read subscriptions', await n('select count(*) from public.subscriptions where cafe_id = $1', [cafeA]), 0);

  await as('authenticated', ownerB);
  expectEqual('ownerB reads only own subscription', (await rows('select cafe_id from public.subscriptions')).map((r) => r.cafe_id), [cafeB]);

  await as('authenticated', admin);
  expectEqual('super_admin reads all subscriptions', await n('select count(*) from public.subscriptions where cafe_id in ($1, $2)', [cafeA, cafeB]), 2);
  expectEqual('super_admin updates a subscription', (await rows("update public.subscriptions set plan = 'growth', amount = 29 where cafe_id = $1 returning id", [cafeA])).length, 1);
}

// ---------------------------------------------------------------------------
// 13. Storage bucket & folder policies
// ---------------------------------------------------------------------------
section('Storage (cafe-assets)');
{
  await as('postgres');
  const bucket = await one("select * from storage.buckets where id = 'cafe-assets'");
  expectEqual('bucket is public with size + mime limits', [bucket?.public, Number(bucket?.file_size_limit), (bucket?.allowed_mime_types ?? []).includes('image/png'), (bucket?.allowed_mime_types ?? []).includes('application/x-msdownload')], [true, 5242880, true, false]);

  await as('authenticated', ownerA);
  const objA = (await one("insert into storage.objects (bucket_id, name) values ('cafe-assets', $1) returning id", [`${cafeA}/logo.png`])).id;
  await expectError('owner cannot upload into another cafe folder', () => rows("insert into storage.objects (bucket_id, name) values ('cafe-assets', $1)", [`${cafeB}/evil.png`]), /row-level security|42501/);
  await expectError('malformed folder is denied, not a cast error', () => rows("insert into storage.objects (bucket_id, name) values ('cafe-assets', 'not-a-uuid/logo.png')"), /row-level security|42501/);

  await as('authenticated', staffA);
  const objA2 = (await one("insert into storage.objects (bucket_id, name) values ('cafe-assets', $1) returning id", [`${cafeA}/products/croissant.png`])).id;
  ok('staff uploads into own cafe folder');
  await as('authenticated', guest);
  await expectError('customer cannot upload into a cafe folder', () => rows("insert into storage.objects (bucket_id, name) values ('cafe-assets', $1)", [`${cafeA}/guest.png`]), /row-level security|42501/);
  await as('anon');
  await expectError('anon cannot upload', () => rows("insert into storage.objects (bucket_id, name) values ('cafe-assets', $1)", [`${cafeA}/anon.png`]), /row-level security|42501/);

  await as('postgres');
  const objB = (await one("insert into storage.objects (bucket_id, name) values ('cafe-assets', $1) returning id", [`${cafeB}/cover.png`])).id;

  await as('anon');
  expectEqual('public can read all objects in the public bucket', await n("select count(*) from storage.objects where bucket_id = 'cafe-assets' and id in ($1, $2, $3)", [objA, objA2, objB]), 3);

  await as('authenticated', ownerA);
  await expectError('owner cannot move an object into another cafe folder', () => rows("update storage.objects set name = $2 where id = $1", [objA, `${cafeB}/stolen.png`]), /row-level security|42501/);
  expectEqual('owner renames an object inside own folder', (await rows("update storage.objects set name = $2 where id = $1 returning id", [objA, `${cafeA}/logo-v2.png`])).length, 1);
  expectEqual('owner cannot delete another cafe object', (await rows('delete from storage.objects where id = $1 returning id', [objB])).length, 0);
  expectEqual('owner deletes own object', (await rows('delete from storage.objects where id = $1 returning id', [objA])).length, 1);
  await as('authenticated', staffA);
  expectEqual('staff deletes own cafe object', (await rows('delete from storage.objects where id = $1 returning id', [objA2])).length, 1);
}

// ---------------------------------------------------------------------------
// 14. Anon surface & helper functions
// ---------------------------------------------------------------------------
section('Anon surface & helper functions');
{
  await as('anon');
  expectEqual('anon reads theme catalog', await n('select count(*) from public.themes'), 20);
  expectEqual('anon sees active cafes', await n('select count(*) from public.cafes where id in ($1, $2)', [cafeA, cafeB]), 2);
  expectEqual('anon sees active menu categories', await n('select count(*) from public.categories where id in ($1, $2)', [catA1, catA2]), 2);
  await expectError('anon cannot read profiles', () => rows('select * from public.profiles'), /permission denied|42501/);
  await expectError('anon cannot read customers', () => rows('select * from public.customers'), /permission denied|42501/);
  await expectError('anon cannot read orders', () => rows('select * from public.orders'), /permission denied|42501/);
  await expectError('anon cannot read order items', () => rows('select * from public.order_items'), /permission denied|42501/);
  await expectError('anon cannot read subscriptions', () => rows('select * from public.subscriptions'), /permission denied|42501/);
  await expectError('anon cannot read cafe_members', () => rows('select * from public.cafe_members'), /permission denied|42501/);
  expectEqual('anon helper checks return false (not errors)', [await one('select public.is_super_admin() as v')].map((r) => r.v), [false]);
  expectEqual('anon is_cafe_member false', (await one('select public.is_cafe_member($1) as v', [cafeA])).v, false);

  await as('authenticated', ownerA);
  expectEqual('ownerA is member + owner of cafe A', [await one('select public.is_cafe_member($1) as m, public.is_cafe_owner($1) as o', [cafeA])].map((r) => [r.m, r.o]), [[true, true]]);
  expectEqual('ownerA is not member of cafe B', await one('select public.is_cafe_member($1) as m', [cafeB]).then((r) => r.m), false);

  await as('authenticated', guest);
  expectEqual('customer is not a member of any cafe', await one('select public.is_cafe_member($1) as m', [cafeA]).then((r) => r.m), false);
}

// ---------------------------------------------------------------------------
// 15. SQL Editor verification script (supabase/checks/verify_phase2.sql)
// ---------------------------------------------------------------------------
section('SQL Editor verification script');
{
  const res = await db.query(readFileSync(join(root, 'supabase', 'checks', 'verify_phase2.sql'), 'utf8'));
  const failedRows = res.rows.filter((r) => r.status !== 'PASS');
  if (failedRows.length === 0) {
    ok(`verify_phase2.sql: all ${res.rows.length} checks report PASS`);
  } else {
    bad(
      'verify_phase2.sql reports failures',
      failedRows.map((r) => `${r.area} / ${r.check_name} = ${r.status} (${r.detail})`).join('; '),
    );
  }
}

// ---------------------------------------------------------------------------
await as('postgres');
console.log(`\n${passed} checks passed, ${failures.length} failed.`);
if (failures.length) {
  for (const f of failures) console.log(` - ${f.name}: ${f.detail}`);
  process.exit(1);
}
process.exit(0);
