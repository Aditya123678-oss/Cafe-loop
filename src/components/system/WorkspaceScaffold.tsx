import { Link } from 'react-router-dom';
import { ArrowLeft, LogOut, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/useAuth';

interface ScaffoldProps {
  phase: number;
  title: string;
  description: string;
  upcoming: string[];
}

/**
 * Honest placeholder for authenticated surfaces that arrive in later phases.
 * It proves the auth/role/route pipeline works end to end without pretending
 * that unfinished features exist.
 */
export function WorkspaceScaffold({ phase, title, description, upcoming }: ScaffoldProps) {
  const { user, profile, role, signOut } = useAuth();

  return (
    <div className="relative flex min-h-dvh flex-col bg-background">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(60%_50%_at_50%_0%,black,transparent)]" />

      <header className="relative z-10 border-b border-border/70">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/" className="rounded-lg" aria-label="CafeLoop home">
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/">
                <ArrowLeft />
                Home
              </Link>
            </Button>
            <Button variant="outline" size="sm" onClick={() => void signOut()}>
              <LogOut />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-5 py-16 sm:px-8">
        <div className="mx-auto w-full max-w-2xl">
          <Badge variant="accent" className="mb-5">
            Phase {phase} · Scaffolded in Phase 1
          </Badge>
          <h1 className="display text-[2.4rem] leading-[1.05] tracking-[-0.03em] sm:text-[3rem]">{title}</h1>
          <p className="mt-4 text-[1.0625rem] leading-relaxed text-muted-foreground">{description}</p>

          <div className="mt-8 grid gap-4 sm:grid-cols-[1.15fr_0.85fr]">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
              <h2 className="text-sm font-semibold">What lands here</h2>
              <ul className="mt-4 space-y-3">
                {upcoming.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                    <span className="mt-0.5 inline-flex size-4.5 shrink-0 items-center justify-center rounded-full bg-accent/12 text-accent">
                      <span className="size-1.5 rounded-full bg-current" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
              <h2 className="inline-flex items-center gap-2 text-sm font-semibold">
                <ShieldCheck className="size-4 text-success" />
                Session verified
              </h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Signed in as</dt>
                  <dd className="mt-0.5 truncate font-medium">{profile?.full_name ?? user?.email ?? 'Unknown'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Email</dt>
                  <dd className="mt-0.5 truncate font-medium">{user?.email ?? '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Platform role</dt>
                  <dd className="mt-1">
                    <Badge variant={role === 'super_admin' ? 'gold' : 'secondary'}>
                      {role ? role.replace('_', ' ') : 'no profile yet'}
                    </Badge>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
