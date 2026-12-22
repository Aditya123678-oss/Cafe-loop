/**
 * Regenerates supabase/migrations/0007_seed_themes.sql from
 * src/features/themes/themes.ts — the visual source of truth for the catalog.
 *
 *   npm run seed:themes
 *
 * esbuild (already required by Vite) bundles the TypeScript catalog so this
 * script can run in plain Node without a build step of its own.
 */
import { build } from 'esbuild';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const entry = join(root, 'src', 'features', 'themes', 'themes.ts');
const target = join(root, 'supabase', 'migrations', '0007_seed_themes.sql');

const bundled = await build({
  entryPoints: [entry],
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  write: false,
  logLevel: 'silent',
});
const code = bundled.outputFiles[0].text;
const { THEMES } = await import(`data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`);

if (!Array.isArray(THEMES) || THEMES.length === 0) {
  throw new Error('src/features/themes/themes.ts did not export a THEMES list.');
}

const q = (value) => `'${String(value).replace(/'/g, "''")}'`;
const rows = THEMES.map((theme, index) => {
  const tokens = JSON.stringify(theme.tokens);
  return [
    '  (',
    `    ${q(theme.id)}, ${q(theme.name)}, ${q(theme.tagline)}, ${q(theme.category)}, ${q(theme.description)},`,
    `    ${theme.isPremium ? 'true' : 'false'}, ${index}, $tokens$${tokens}$tokens$::jsonb`,
    '  )',
  ].join('\n');
}).join(',\n');

const sql = `-- ============================================================================
-- CafeLoop · 0007 · Seed the theme catalog (20 presets)
-- Safe to re-run. Generated from src/features/themes/themes.ts — keep that
-- file as the visual source of truth and regenerate this seed when it changes.
-- ============================================================================

insert into public.themes (id, name, tagline, category, description, is_premium, sort_order, tokens)
values
${rows}
on conflict (id) do update
set name = excluded.name,
    tagline = excluded.tagline,
    category = excluded.category,
    description = excluded.description,
    is_premium = excluded.is_premium,
    sort_order = excluded.sort_order,
    tokens = excluded.tokens;
`;

writeFileSync(target, sql, 'utf8');
console.log(`Seeded ${THEMES.length} themes → supabase/migrations/0007_seed_themes.sql (${Buffer.byteLength(sql, 'utf8')} bytes)`);
