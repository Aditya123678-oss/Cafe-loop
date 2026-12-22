import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';
import { env } from './env';

/** Typed browser client (see src/types/database.ts for the schema surface). */
export type CafeLoopClient = SupabaseClient<Database>;

/**
 * Browser Supabase client.
 *
 * `null` when the project has not been configured yet, so the UI can render
 * a helpful setup state instead of crashing at import time.
 *
 * Session persistence uses localStorage (the library default) and tokens are
 * refreshed automatically. Nothing here ever sees a service-role key.
 */
export const supabase: CafeLoopClient | null = env.isSupabaseConfigured
  ? createClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
        storageKey: 'cafeloop.auth',
      },
      global: {
        headers: { 'x-application-name': 'cafeloop-web' },
      },
    })
  : null;

/** Assert the client exists; used inside modules that are only reachable when configured. */
export function requireSupabase(): CafeLoopClient {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.',
    );
  }
  return supabase;
}

/** Translate raw Supabase / Postgres errors into human-friendly messages. */
export function describeError(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (!error) return fallback;

  const maybe = error as { message?: string; code?: string; status?: number; error_description?: string };
  const message = maybe.error_description ?? maybe.message ?? '';
  const code = maybe.code ?? '';

  if (!message) return fallback;

  // Auth
  if (/invalid login credentials/i.test(message)) return 'That email and password combination is incorrect.';
  if (/email not confirmed/i.test(message)) return 'Please confirm your email address before signing in.';
  if (/user already registered|already been registered/i.test(message)) return 'An account with this email already exists. Try signing in instead.';
  if (/password should be at least/i.test(message)) return 'Your password must be at least 8 characters long.';
  if (/rate limit|too many requests/i.test(message) || maybe.status === 429) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (/failed to fetch|networkerror|load failed/i.test(message)) {
    return 'We could not reach the server. Check your connection and try again.';
  }

  // Postgres
  if (code === '23505' || /duplicate key/i.test(message)) return 'That value is already in use. Please choose another.';
  if (code === '23503' || /foreign key/i.test(message)) return 'A related record could not be found.';
  if (code === '42501' || /row-level security|permission denied/i.test(message)) {
    return 'You do not have permission to perform this action.';
  }

  return message;
}
