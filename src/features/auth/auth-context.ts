import { createContext } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import type { Profile, UserRole } from '@/types';

export interface SignUpInput {
  email: string;
  password: string;
  fullName: string;
  /** 'owner' self-serve accounts get the cafe_owner role; customers get 'customer'. */
  intent: 'owner' | 'customer';
}

export interface AuthResult {
  error: string | null;
  role?: UserRole | null;
  needsEmailConfirmation?: boolean;
}

export interface AuthContextValue {
  /** Whether Supabase environment variables are present and valid. */
  configured: boolean;
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  role: UserRole | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (input: SignUpInput) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<AuthResult>;
  updatePassword: (password: string) => Promise<AuthResult>;
  refreshProfile: () => Promise<Profile | null>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/** Where a user lands after authentication, based on their platform role. */
export function resolveHome(role: UserRole | null | undefined): string {
  switch (role) {
    case 'super_admin':
      return '/admin';
    case 'cafe_owner':
    case 'staff':
      return '/app';
    case 'customer':
      return '/account';
    default:
      return '/onboarding';
  }
}
