import { Loader2 } from 'lucide-react';
import { LogoMark } from '@/components/brand/Logo';

/** Full-screen loading state used while the session is being restored. */
export function FullPageLoader({ label = 'Loading your workspace…' }: { label?: string }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background">
      <LogoMark className="size-10 animate-pulse" />
      <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-3.5 animate-spin" />
        {label}
      </p>
    </div>
  );
}
