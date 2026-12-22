import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PLANS } from '@/lib/plans';
import { cn } from '@/lib/utils';
import { SectionHeading } from './Features';

export function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-24 py-20 sm:py-28">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Simple pricing"
          title={
            <>
              Start free. <span className="text-accent italic">Grow</span> when the queue does.
            </>
          }
          copy="Every plan includes the full menu, ordering, loyalty engine and all twenty themes. Upgrade for deeper insight and bigger teams."
        />

        <div className="mt-14 grid items-start gap-5 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                'relative flex h-full flex-col rounded-3xl border p-7 transition-all duration-300 sm:p-8',
                plan.highlight
                  ? 'border-primary bg-primary text-primary-foreground shadow-[var(--shadow-lift)] lg:-translate-y-3'
                  : 'border-border bg-card text-card-foreground shadow-[var(--shadow-soft)] hover:border-foreground/15',
              )}
            >
              {plan.highlight && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-accent px-3.5 py-1 text-[0.6875rem] font-bold tracking-[0.08em] text-accent-foreground uppercase shadow-[0_8px_20px_-8px_var(--accent)]">
                  Most popular
                </span>
              )}

              <div className="flex items-baseline justify-between">
                <h3 className="font-display text-2xl font-medium tracking-tight">{plan.name}</h3>
                {plan.id === 'starter' && (
                  <span className={cn('rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold', plan.highlight ? 'bg-white/10' : 'bg-secondary')}>
                    No card needed
                  </span>
                )}
              </div>
              <p className={cn('mt-2 text-sm leading-relaxed', plan.highlight ? 'text-primary-foreground/65' : 'text-muted-foreground')}>
                {plan.tagline}
              </p>

              <div className="mt-7 flex items-end gap-2">
                <span className="font-display text-[3.25rem] leading-none font-medium tracking-[-0.03em] tabular-nums">
                  ${plan.price}
                </span>
                <span className={cn('pb-1.5 text-sm', plan.highlight ? 'text-primary-foreground/60' : 'text-muted-foreground')}>
                  {plan.cadence}
                </span>
              </div>

              <div className={cn('my-7 h-px w-full', plan.highlight ? 'bg-white/12' : 'bg-border')} />

              <ul className="flex-1 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-[0.9375rem]">
                    <span
                      className={cn(
                        'mt-0.5 inline-flex size-4.5 shrink-0 items-center justify-center rounded-full',
                        plan.highlight ? 'bg-accent text-accent-foreground' : 'bg-success/12 text-success',
                      )}
                    >
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    <span className={plan.highlight ? 'text-primary-foreground/90' : undefined}>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                size="lg"
                variant={plan.highlight ? 'accent' : 'outline'}
                className="mt-8 w-full"
                asChild
              >
                <Link to="/signup">
                  {plan.price === 0 ? 'Start for free' : `Choose ${plan.name}`}
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Prices in USD, billed monthly. Subscriptions are managed from your workspace — no hidden transaction fees on
          orders placed through your QR menu.
        </p>
      </div>
    </section>
  );
}
