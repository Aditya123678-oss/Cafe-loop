/**
 * Environment configuration.
 *
 * Vite only exposes variables prefixed with `VITE_`, and every value in this
 * file ships to the browser. The Supabase *anon* key is designed to be public:
 * it is constrained by Row Level Security. A service-role key must never appear
 * here — see `.env.example`.
 */

const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

const PLACEHOLDER_PATTERN = /your-project-ref|your-anon-key|example\.supabase\.co/i;

function looksValidUrl(value: string): boolean {
  if (!value || PLACEHOLDER_PATTERN.test(value)) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function looksValidKey(value: string): boolean {
  return value.length > 20 && !PLACEHOLDER_PATTERN.test(value);
}

export const env = {
  supabaseUrl: rawUrl,
  supabaseAnonKey: rawAnonKey,
  appUrl: import.meta.env.VITE_APP_URL?.trim() || '',
  isSupabaseConfigured: looksValidUrl(rawUrl) && looksValidKey(rawAnonKey),
  isProduction: import.meta.env.PROD,
} as const;

export const envIssues: string[] = (() => {
  const issues: string[] = [];
  if (!looksValidUrl(rawUrl)) {
    issues.push('VITE_SUPABASE_URL is missing or is still the placeholder value.');
  }
  if (!looksValidKey(rawAnonKey)) {
    issues.push('VITE_SUPABASE_ANON_KEY is missing or is still the placeholder value.');
  }
  return issues;
})();
