import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { ShieldAlert } from 'lucide-react';
import { FullPageLoader } from '@/components/system/FullPageLoader';
import { SetupRequired } from '@/components/system/SetupRequired';
import { Button } from '@/components/ui/button';
import type { UserRole } from '@/types';
import { resolveHome } from './auth-context';
import { useAuth } from './useAuth';

/**
 * Route guard for authenticated areas.
 *
 * `allow` restricts access to specific platform roles. This is a UX gate only:
 * every query and mutation remains protected by Row Level Security in Postgres,
 * so a tampered client cannot read or change another role's data.
 */
export function RequireAuth({ allow, children }: { allow?: UserRole[]; children: ReactNode }) {
  const { configured, loading, session, role } = useAuth();
  const location = useLocation();

  if (!configured) return <SetupRequired />;
  if (loading) return <FullPageLoader />;

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  if (allow && (!role || !allow.includes(role))) {
    const home = resolveHome(role);
    const here = location.pathname;
    // If the role's own home is this route, the profile is incomplete — show a clear message instead of looping.
    if (home === here) return <AccessDenied role={role} />;
    return <Navigate to={home} replace />;
  }

  return <>{children}</>;
}

/** Shown when an authenticated user reaches a surface their role cannot use. */
export function AccessDenied({ role }: { role: UserRole | null }) {
  const { signOut, profile } = useAuth();

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-5 py-16">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-[var(--shadow-soft)]">
        <div className="mx-auto mb-5 inline-flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <ShieldAlert className="size-5" />
        </div>
        <h1 className="display text-2xl tracking-tight">Access restricted</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {profile?.full_name ? `Hi ${profile.full_name.split(' ')[0]}, ` : ''}
          your account{role ? ` (${role.replace('_', ' ')})` : ''} doesn&apos;t have access to this area. If you
          believe this is a mistake, contact your cafe administrator.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Button variant="outline" asChild>
            <a href="/">Go home</a>
          </Button>
          <Button onClick={() => void signOut()}>Sign out</Button>
        </div>
      </div>
    </div>
  );
}
