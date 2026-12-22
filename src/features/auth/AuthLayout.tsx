import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, QrCode, Sparkles, Users } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { FullPageLoader } from '@/components/system/FullPageLoader';
import { SetupRequired } from '@/components/system/SetupRequired';
import { resolveHome } from './auth-context';
import { useAuth } from './useAuth';

/** Auth layout: form on the left, an editorial brand panel on the right. */
export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh bg-background">
      <div className="flex w-full flex-col lg:w-[54%] lg:max-w-[720px]">
        <header className="flex items-center justify-between px-5 py-6 sm:px-10">
          <Link to="/" aria-label="CafeLoop home" className="rounded-lg">
            <Logo />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to home
          </Link>
        </header>

        <main className="flex flex-1 items-center px-5 py-8 sm:px-10 lg:py-12">
          <div className="animate-rise mx-auto w-full max-w-[420px]">
            <h1 className="display text-[2rem] leading-[1.1] tracking-[-0.03em] sm:text-[2.5rem]">{title}</h1>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground">{subtitle}</p>
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-8 text-center text-sm text-muted-foreground">{footer}</div>}
          </div>
        </main>

        <footer className="px-5 py-6 text-xs text-muted-foreground sm:px-10">
          © {new Date().getFullYear()} CafeLoop. Built for independent cafes.
        </footer>
      </div>

      <BrandPanel />
    </div>
  );
}

function BrandPanel() {
  return (
    <aside className="relative hidden flex-1 overflow-hidden bg-[#17120F] text-[#F3ECE4] lg:block">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(70% 55% at 75% 15%, rgb(224 101 59 / 0.28) 0%, transparent 60%), radial-gradient(60% 50% at 10% 95%, rgb(198 154 69 / 0.16) 0%, transparent 65%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(80% 70% at 60% 40%, black, transparent)',
        }}
      />

      <div className="relative flex h-full flex-col justify-between p-12 xl:p-16">
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#F3ECE4]/80 backdrop-blur">
          <Sparkles className="size-3.5 text-[#E0653B]" />
          The operating system for modern cafes
        </div>

        <div className="my-10 max-w-md">
          <p className="font-display text-[2.6rem] leading-[1.08] font-medium tracking-[-0.025em] xl:text-[3rem]">
            Every great cafe runs on a{' '}
            <em className="text-[#E0653B] not-italic">
              <span className="font-display italic">loop</span>
            </em>
            .
          </p>
          <p className="mt-5 max-w-sm text-[0.9375rem] leading-relaxed text-[#F3ECE4]/65">
            From the first scan to the last sip — menus, orders, loyalty and insight, connected in one calm
            workspace.
          </p>
        </div>

        <div className="grid max-w-md gap-3">
          <PanelFeature icon={<QrCode className="size-4" />} title="One scan to order" copy="A branded QR menu for every table." />
          <PanelFeature icon={<Users className="size-4" />} title="Loyalty on autopilot" copy="Points earned the moment an order completes." />
          <PanelFeature icon={<ShieldCheck className="size-4" />} title="Private by design" copy="Each cafe's data is isolated at the database level." />
        </div>
      </div>
    </aside>
  );
}

function PanelFeature({ icon, title, copy }: { icon: ReactNode; title: string; copy: string }) {
  return (
    <div className="flex items-start gap-3.5 rounded-2xl border border-white/8 bg-white/[0.035] p-4 backdrop-blur-sm">
      <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#E0653B]/15 text-[#F08356]">
        {icon}
      </span>
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-0.5 text-[0.8125rem] text-[#F3ECE4]/55">{copy}</p>
      </div>
    </div>
  );
}

/**
 * Wraps auth-only pages. Sends already-authenticated visitors to their home,
 * unless `allowAuthenticated` is set (needed for the password-recovery flow,
 * where Supabase signs the user in with a short-lived session).
 */
export function AuthPage({
  children,
  allowAuthenticated = false,
}: {
  children: ReactNode;
  allowAuthenticated?: boolean;
}) {
  const { configured, loading, session, role } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  if (!configured) return <SetupRequired />;
  if (loading) return <FullPageLoader />;
  if (session && !allowAuthenticated) {
    return <Navigate to={from && isAllowedForRole(from, role) ? from : resolveHome(role)} replace />;
  }
  return <>{children}</>;
}

function isAllowedForRole(path: string, role: ReturnType<typeof useAuth>['role']): boolean {
  if (role === 'super_admin') return path.startsWith('/admin');
  if (role === 'cafe_owner' || role === 'staff') return path.startsWith('/app');
  if (role === 'customer') return path.startsWith('/account');
  return false;
}
