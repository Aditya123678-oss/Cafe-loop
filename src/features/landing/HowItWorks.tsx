import { ArrowRight, QrCode, SlidersHorizontal, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SectionHeading } from './Features';

const STEPS = [
  {
    n: '01',
    icon: <Store className="size-5" />,
    title: 'Claim your workspace',
    copy: 'Sign up in under a minute. Your cafe gets a private, secure tenant with its own URL and trial plan.',
  },
  {
    n: '02',
    icon: <SlidersHorizontal className="size-5" />,
    title: 'Pour in your menu',
    copy: 'Organise categories, add dishes with prices and photos, then pick one of twenty themes that feels like your room.',
  },
  {
    n: '03',
    icon: <QrCode className="size-5" />,
    title: 'Print your QR & go live',
    copy: 'Place the code on tables. Guests scan, order, earn loyalty. Orders stream to your dashboard in real time.',
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 border-y border-border/70 bg-secondary/35 py-20 sm:py-28">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="From sign-up to first order"
          title={
            <>
              Open your doors. <span className="text-muted-foreground">We&apos;ll handle the rest.</span>
            </>
          }
          copy="Most cafes are taking their first live order the same afternoon. No developers, no hardware, no POS swap."
        />

        <div className="relative mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
          <div
            className="pointer-events-none absolute top-[26px] right-[16%] left-[16%] hidden h-px md:block"
            style={{ backgroundImage: 'linear-gradient(to right, var(--border) 55%, transparent 0)', backgroundSize: '14px 1px', backgroundRepeat: 'repeat-x' }}
          />
          {STEPS.map((step) => (
            <div key={step.n} className="relative">
              <div className="flex items-center gap-4">
                <span className="relative z-10 inline-flex size-13 items-center justify-center rounded-2xl border border-border bg-card text-foreground shadow-[var(--shadow-soft)]">
                  {step.icon}
                </span>
                <span className="font-display text-4xl leading-none font-medium tracking-tight text-border">{step.n}</span>
              </div>
              <h3 className="mt-6 text-xl font-semibold tracking-[-0.015em]">{step.title}</h3>
              <p className="mt-2 max-w-sm text-[0.9375rem] leading-relaxed text-muted-foreground">{step.copy}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Button size="lg" asChild>
            <a href="#pricing">
              See plans
              <ArrowRight />
            </a>
          </Button>
          <Button size="lg" variant="ghost" asChild>
            <a href="#themes">Browse the theme gallery</a>
          </Button>
        </div>
      </div>
    </section>
  );
}
