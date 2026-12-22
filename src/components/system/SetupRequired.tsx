import { AlertTriangle, Terminal } from 'lucide-react';
import { envIssues } from '@/lib/env';
import { Logo } from '@/components/brand/Logo';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

/**
 * Shown whenever Supabase environment variables are missing or still contain
 * placeholder values. Prevents half-working screens and tells the developer
 * exactly what to do.
 */
export function SetupRequired() {
  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden px-5 py-16">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(70%_60%_at_50%_40%,black,transparent)]" />
      <div className="relative w-full max-w-xl">
        <Logo className="mb-8" />
        <div className="rounded-2xl border border-border bg-card p-7 shadow-[var(--shadow-lift)] sm:p-9">
          <div className="mb-5 inline-flex size-11 items-center justify-center rounded-xl bg-warning/12 text-warning">
            <Terminal className="size-5" />
          </div>
          <h1 className="display text-2xl tracking-tight">Connect your Supabase project</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            CafeLoop is ready, but it needs a Supabase project to store cafes, menus and orders.
            Add your project credentials and restart the dev server.
          </p>

          <Alert variant="warning" className="mt-5">
            <AlertTriangle />
            <div>
              <AlertTitle>Missing configuration</AlertTitle>
              <AlertDescription>
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {envIssues.map((issue) => (
                    <li key={issue}>{issue}</li>
                  ))}
                </ul>
              </AlertDescription>
            </div>
          </Alert>

          <ol className="mt-6 space-y-4 text-sm">
            <li className="flex gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold">1</span>
              <div>
                <p className="font-medium">Create a Supabase project</p>
                <p className="text-muted-foreground">Pick a region close to your cafes and copy the Project URL.</p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold">2</span>
              <div>
                <p className="font-medium">Copy the anon (public) key</p>
                <p className="text-muted-foreground">Found in Project Settings → API. Never use the service-role key in the browser.</p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold">3</span>
              <div>
                <p className="font-medium">Create <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-xs">.env.local</code></p>
                <pre className="scrollbar-thin mt-2 overflow-x-auto rounded-lg bg-primary p-3 font-mono text-xs leading-relaxed text-primary-foreground">
{`VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
VITE_APP_URL=http://localhost:5173`}
                </pre>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
