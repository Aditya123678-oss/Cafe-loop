import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { env } from '@/lib/env';
import { describeError, supabase } from '@/lib/supabase';
import type { Profile, UserRole } from '@/types';
import { AuthContext, type AuthContextValue, type AuthResult, type SignUpInput } from './auth-context';

/**
 * Owns the Supabase session and the signed-in user's profile (including role).
 * Rendered once at the app root. All authorization decisions made from this
 * state are UX only — the database enforces access with Row Level Security.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(env.isSupabaseConfigured);

  const fetchProfile = useCallback(async (userId: string): Promise<Profile | null> => {
    if (!supabase) return null;
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, phone, avatar_url, role, created_at, updated_at')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.warn('[auth] Unable to load profile:', error.message);
        return null;
      }
      return (data as Profile | null) ?? null;
    } catch (err) {
      console.warn('[auth] Profile request failed:', err);
      return null;
    }
  }, []);

  const applySession = useCallback(
    async (nextSession: Session | null) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (!nextSession?.user) {
        setProfile(null);
        setLoading(false);
        return;
      }

      const nextProfile = await fetchProfile(nextSession.user.id);
      setProfile(nextProfile);
      setLoading(false);
    },
    [fetchProfile],
  );

  useEffect(() => {
    // Without a configured client, `loading` already starts as false.
    if (!supabase) return;

    let active = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      void applySession(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      // Defer Supabase queries out of the auth callback to avoid lock contention.
      window.setTimeout(() => {
        if (active) void applySession(nextSession);
      }, 0);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [applySession]);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { error: 'Authentication is not configured yet.' };
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (error) return { error: describeError(error, 'Unable to sign in.') };

      const nextProfile = data.user ? await fetchProfile(data.user.id) : null;
      if (data.session) {
        setSession(data.session);
        setUser(data.session.user);
        setProfile(nextProfile);
        setLoading(false);
      }
      return { error: null, role: nextProfile?.role ?? null };
    } catch (err) {
      return { error: describeError(err, 'Unable to sign in.') };
    }
  }, [fetchProfile]);

  const signUp = useCallback(async (input: SignUpInput): Promise<AuthResult> => {
    if (!supabase) return { error: 'Authentication is not configured yet.' };
    try {
      const { data, error } = await supabase.auth.signUp({
        email: input.email.trim().toLowerCase(),
        password: input.password,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
          data: {
            full_name: input.fullName.trim(),
            // The database trigger validates this hint and only accepts
            // 'cafe_owner' or 'customer'. Privileged roles can never be self-assigned.
            requested_role: input.intent === 'owner' ? 'cafe_owner' : 'customer',
          },
        },
      });
      if (error) return { error: describeError(error, 'Unable to create your account.') };

      const needsEmailConfirmation = !data.session;
      if (data.session) {
        const nextProfile = data.user ? await fetchProfile(data.user.id) : null;
        setSession(data.session);
        setUser(data.session.user);
        setProfile(nextProfile);
        setLoading(false);
        return { error: null, role: nextProfile?.role ?? null, needsEmailConfirmation };
      }
      return { error: null, role: null, needsEmailConfirmation };
    } catch (err) {
      return { error: describeError(err, 'Unable to create your account.') };
    }
  }, [fetchProfile]);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
  }, []);

  const sendPasswordReset = useCallback(async (email: string): Promise<AuthResult> => {
    if (!supabase) return { error: 'Authentication is not configured yet.' };
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) return { error: describeError(error, 'Unable to send the reset link.') };
      return { error: null };
    } catch (err) {
      return { error: describeError(err, 'Unable to send the reset link.') };
    }
  }, []);

  const updatePassword = useCallback(async (password: string): Promise<AuthResult> => {
    if (!supabase) return { error: 'Authentication is not configured yet.' };
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) return { error: describeError(error, 'Unable to update your password.') };
      return { error: null };
    } catch (err) {
      return { error: describeError(err, 'Unable to update your password.') };
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!supabase) return null;
    const { data } = await supabase.auth.getUser();
    if (!data.user) return null;
    const nextProfile = await fetchProfile(data.user.id);
    setProfile(nextProfile);
    return nextProfile;
  }, [fetchProfile]);

  const role: UserRole | null = profile?.role ?? null;

  const value = useMemo<AuthContextValue>(
    () => ({
      configured: env.isSupabaseConfigured,
      session,
      user,
      profile,
      role,
      loading,
      signIn,
      signUp,
      signOut,
      sendPasswordReset,
      updatePassword,
      refreshProfile,
    }),
    [
      session,
      user,
      profile,
      role,
      loading,
      signIn,
      signUp,
      signOut,
      sendPasswordReset,
      updatePassword,
      refreshProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
