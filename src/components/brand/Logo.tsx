import { cn } from '@/lib/utils';

interface LogoMarkProps {
  className?: string;
}

/** CafeLoop mark: two interlocking rings (the "loop") set in a rounded tile. */
export function LogoMark({ className }: LogoMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      role="img"
      aria-label="CafeLoop"
      className={cn('size-8 shrink-0', className)}
    >
      <rect width="32" height="32" rx="9.5" fill="currentColor" />
      <circle cx="12.4" cy="17" r="5.1" fill="none" stroke="var(--logo-ring, #FBF8F4)" strokeWidth="2.1" />
      <circle cx="19.6" cy="17" r="5.1" fill="none" stroke="var(--logo-ring, #FBF8F4)" strokeWidth="2.1" />
      <circle cx="16" cy="17" r="1.5" fill="var(--logo-dot, #E0653B)" />
    </svg>
  );
}

interface LogoProps {
  className?: string;
  markClassName?: string;
  showWordmark?: boolean;
  tone?: 'default' | 'light';
}

export function Logo({ className, markClassName, showWordmark = true, tone = 'default' }: LogoProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2.5',
        tone === 'light' ? 'text-[#F3ECE4]' : 'text-foreground',
        className,
      )}
      style={tone === 'light' ? ({ '--logo-ring': '#17120F', '--logo-dot': '#F3ECE4' } as React.CSSProperties) : undefined}
    >
      <LogoMark className={cn('size-8 text-primary', tone === 'light' && 'text-[#F3ECE4]', markClassName)} />
      {showWordmark && (
        <span className="font-display text-[1.375rem] leading-none font-semibold tracking-[-0.02em]">
          CafeLoop
          <span className="text-accent" aria-hidden="true">
            .
          </span>
        </span>
      )}
    </span>
  );
}
