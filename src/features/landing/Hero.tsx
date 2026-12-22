import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BadgeCheck, Check, QrCode, Sparkles, Star, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getTheme } from '@/features/themes/themes';
import { PhoneFrame } from './MenuPhonePreview';

const heroTheme = getTheme('coffee-house');

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-16 sm:pt-40 sm:pb-24">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(60% 50% at 82% 18%, rgb(224 101 59 / 0.14) 0%, transparent 60%), radial-gradient(48% 42% at 6% 72%, rgb(198 154 69 / 0.12) 0%, transparent 65%)',
          }}
        />
        <div className="grid-lines absolute inset-0 opacity-70 [mask-image:radial-gradient(75%_65%_at_50%_35%,black,transparent)]" />
      </div>

      <div className="mx-auto grid w-full max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.04fr_0.96fr] lg:gap-8">
        {/* Copy */}
        <div className="animate-rise max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 py-1 pr-3.5 pl-1.5 text-[0.8125rem] font-medium text-foreground shadow-xs backdrop-blur">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 text-[0.6875rem] font-semibold tracking-wide text-primary-foreground uppercase">
              <Sparkles className="size-3 text-accent" />
              New
            </span>
            QR ordering, loyalty &amp; analytics in one place
          </div>

          <h1 className="display mt-7 text-[2.9rem] leading-[0.98] tracking-[-0.035em] text-foreground sm:text-[3.9rem] lg:text-[4.15rem]">
            Your cafe, running in a{' '}
            <span className="relative inline-block whitespace-nowrap text-accent italic">
              perfect loop
              <svg
                viewBox="0 0 240 14"
                fill="none"
                className="absolute -bottom-2 left-0 h-3 w-full text-accent/45"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M4 9.5C48 3.5 112 2.5 236 7.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </span>
            .
          </h1>

          <p className="mt-8 text-[1.0625rem] leading-relaxed text-muted-foreground sm:text-[1.125rem]">
            One QR code turns your tables into a digital menu, a live order stream and a loyalty
            programme — while you watch every sale, regular and trend in one calm workspace.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button size="lg" variant="accent" className="h-13 px-7 text-base" asChild>
              <Link to="/signup">
                Start free
                <ArrowRight />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-13 bg-card/70 px-6 text-base backdrop-blur" asChild>
              <a href="#themes">
                Explore 20 themes
                <ArrowUpRight />
              </a>
            </Button>
          </div>

          <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {['Free to start', 'No app for guests', 'Live in an afternoon'].map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <span className="inline-flex size-4.5 items-center justify-center rounded-full bg-success/12 text-success">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Visual */}
        <div className="animate-rise-slow relative mx-auto w-full max-w-[520px] lg:max-w-none" style={{ animationDelay: '120ms' }}>
          <div
            className="absolute top-1/2 left-1/2 -z-10 size-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-2xl"
            style={{ background: 'radial-gradient(circle, rgb(224 101 59 / 0.28) 0%, rgb(198 154 69 / 0.12) 45%, transparent 70%)' }}
          />

          <div className="relative flex justify-center px-1 pt-28 pb-24 sm:pt-16 lg:pt-20">
            <PhoneFrame theme={heroTheme} className="rotate-[-2deg]" />

            {/* Floating: live order — sits above the phone, kissing its top edge */}
            <div className="animate-rise absolute top-0 left-0 w-[206px] rotate-[-4deg] rounded-2xl border border-border bg-card/95 p-3.5 shadow-[var(--shadow-lift)] backdrop-blur sm:left-2 sm:w-[214px]" style={{ animationDelay: '260ms' }}>
              <div className="flex items-center justify-between">
                <span className="eyebrow !text-[0.625rem]">New order</span>
                <span className="inline-flex items-center gap-1.5 text-[0.6875rem] font-semibold text-success">
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-70" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-success" />
                  </span>
                  Live
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold">#1042 · Table 6</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">2× Cappuccino, 1× Almond Croissant</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm font-bold tabular-nums">$17.75</span>
                <span className="rounded-lg bg-primary px-2.5 py-1 text-[0.6875rem] font-semibold text-primary-foreground">Accept</span>
              </div>
            </div>

            {/* Floating: loyalty */}
            <div className="animate-rise absolute right-0 bottom-24 hidden w-[168px] rotate-[3deg] rounded-2xl border border-border bg-card/95 p-3.5 shadow-[var(--shadow-lift)] backdrop-blur sm:block sm:-right-1 xl:-right-6" style={{ animationDelay: '380ms' }}>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent/12 text-accent">
                  <Star className="size-4 fill-current" />
                </span>
                <div>
                  <p className="text-[0.6875rem] text-muted-foreground">Loyalty earned</p>
                  <p className="text-sm font-semibold tabular-nums">+45 points</p>
                </div>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                <div className="h-full w-[72%] rounded-full bg-accent" />
              </div>
              <p className="mt-1.5 text-[0.625rem] leading-snug text-muted-foreground">72% toward a free flat white</p>
            </div>

            {/* Floating: QR */}
            <div className="animate-rise absolute top-24 right-0 hidden w-[116px] rotate-[5deg] rounded-2xl border border-border bg-card/95 p-3 shadow-[var(--shadow-lift)] backdrop-blur sm:block sm:right-1 lg:-right-1 xl:-right-4" style={{ animationDelay: '500ms' }}>
              <div className="flex items-center justify-center rounded-xl bg-primary p-2.5 text-primary-foreground">
                <QrCode className="size-12" strokeWidth={1.4} />
              </div>
              <p className="mt-2 text-center text-[0.625rem] leading-tight font-medium text-muted-foreground">Scan for menu</p>
            </div>

            {/* Floating: top seller — below the phone */}
            <div className="animate-rise absolute bottom-0 left-0 hidden w-[204px] rotate-[2deg] rounded-2xl border border-border bg-card/95 p-3.5 shadow-[var(--shadow-lift)] backdrop-blur sm:block sm:left-1" style={{ animationDelay: '620ms' }}>
              <div className="flex items-center gap-2 text-[0.6875rem] font-semibold text-muted-foreground">
                <TrendingUp className="size-3.5 text-success" />
                Today&apos;s top seller
              </div>
              <p className="mt-1.5 text-sm font-semibold">Signature Cappuccino</p>
              <div className="mt-2 flex items-end gap-1">
                {[38, 55, 44, 70, 62, 86, 96].map((h, i) => (
                  <span key={i} className="w-3.5 rounded-t-[3px] bg-primary/85" style={{ height: `${h * 0.28}px` }} />
                ))}
                <span className="ml-2 inline-flex items-center gap-1 text-[0.6875rem] font-semibold text-success">
                  <BadgeCheck className="size-3.5" />
                  +18%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
