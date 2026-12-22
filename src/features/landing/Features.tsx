import type { ReactNode } from 'react';
import {
  BarChart3,
  Check,
  Clock3,
  QrCode,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { THEMES } from '@/features/themes/themes';

function SectionHeading({
  eyebrow,
  title,
  copy,
  align = 'center',
}: {
  eyebrow: string;
  title: ReactNode;
  copy: ReactNode;
  align?: 'center' | 'left';
}) {
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center')}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="display mt-3 text-[2.1rem] leading-[1.06] tracking-[-0.03em] sm:text-[2.75rem]">{title}</h2>
      <p className="mt-4 text-[1.0625rem] leading-relaxed text-muted-foreground">{copy}</p>
    </div>
  );
}

function BentoCard({
  icon,
  title,
  copy,
  className,
  children,
}: {
  icon: ReactNode;
  title: string;
  copy: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-3xl border border-border/80 bg-card p-6 shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-[var(--shadow-lift)] sm:p-7',
        className,
      )}
    >
      <div className="mb-4 inline-flex size-10 items-center justify-center rounded-xl bg-secondary text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
        {icon}
      </div>
      <h3 className="text-[1.0625rem] font-semibold tracking-[-0.01em]">{title}</h3>
      <p className="mt-1.5 max-w-md text-[0.9375rem] leading-relaxed text-muted-foreground">{copy}</p>
      {children && <div className="mt-6 flex-1">{children}</div>}
    </article>
  );
}

export function Features() {
  const paletteThemes = THEMES.filter((theme) =>
    ['coffee-house', 'italian-trattoria', 'luxury-black', 'pastel-bakery', 'japanese-minimal', 'fresh-natural'].includes(theme.id),
  );

  return (
    <section id="features" className="scroll-mt-24 py-20 sm:py-28">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Everything in one loop"
          title={
            <>
              Built for the way a cafe <span className="text-accent italic">actually</span> runs.
            </>
          }
          copy="Not another dashboard for its own sake — seven connected pieces that turn a scan into a sale, a sale into a regular, and a regular into insight."
        />

        <div className="mt-14 grid gap-4 md:grid-cols-6">
          {/* A — QR menu */}
          <BentoCard
            className="md:col-span-4"
            icon={<QrCode className="size-5" />}
            title="A QR menu that feels like your cafe"
            copy="No PDFs, no reprints. Publish a fast, mobile-first menu in minutes, then restyle the whole thing with one click when the seasons change."
          >
            <div className="rounded-2xl border border-border bg-background/70 p-4">
              <div className="flex flex-wrap items-center gap-2">
                {['Coffee', 'Bakes', 'Brunch', 'Cold drinks'].map((chip, i) => (
                  <span
                    key={chip}
                    className={cn(
                      'rounded-full px-3 py-1.5 text-xs font-semibold',
                      i === 0 ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground',
                    )}
                  >
                    {chip}
                  </span>
                ))}
              </div>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {[
                  { name: 'Signature Cappuccino', price: '$4.50', emoji: '☕', veg: true },
                  { name: 'Almond Croissant', price: '$3.75', emoji: '🥐', veg: true },
                  { name: 'Truffle Mushroom Toast', price: '$9.50', emoji: '🍞', veg: false },
                  { name: 'Pistachio Basque', price: '$6.00', emoji: '🍰', veg: true },
                ].map((item) => (
                  <div key={item.name} className="flex items-center gap-3 rounded-xl border border-border bg-card p-2.5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-lg">{item.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[0.8125rem] font-semibold">{item.name}</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <span
                          className={cn(
                            'inline-block size-2 rounded-full ring-2',
                            item.veg ? 'bg-success ring-success/20' : 'bg-destructive ring-destructive/20',
                          )}
                        />
                        {item.price}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </BentoCard>

          {/* B — Live orders */}
          <BentoCard
            className="md:col-span-2"
            icon={<Zap className="size-5" />}
            title="Orders arrive the second they’re placed"
            copy="Guests order from the table. Your team sees it instantly and moves it through a clear status flow."
          >
            <div className="rounded-2xl border border-border bg-background/70 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="eyebrow !text-[0.625rem]">Order #1042 · Table 6</span>
                <span className="inline-flex items-center gap-1.5 text-[0.6875rem] font-semibold text-success">
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-70" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-success" />
                  </span>
                  Live
                </span>
              </div>
              <ol className="space-y-2">
                {[
                  { label: 'Pending', state: 'done' },
                  { label: 'Accepted', state: 'done' },
                  { label: 'Preparing', state: 'active' },
                  { label: 'Ready', state: 'todo' },
                  { label: 'Completed', state: 'todo' },
                ].map((step) => (
                  <li key={step.label} className="flex items-center gap-2.5 text-[0.8125rem]">
                    <span
                      className={cn(
                        'flex size-5 items-center justify-center rounded-full border',
                        step.state === 'done' && 'border-success bg-success text-white',
                        step.state === 'active' && 'border-accent bg-accent/12 text-accent',
                        step.state === 'todo' && 'border-border text-muted-foreground',
                      )}
                    >
                      {step.state === 'done' ? <Check className="size-3" strokeWidth={3} /> : <span className="size-1.5 rounded-full bg-current" />}
                    </span>
                    <span className={cn(step.state === 'todo' ? 'text-muted-foreground' : 'font-medium')}>{step.label}</span>
                    {step.state === 'active' && <Clock3 className="ml-auto size-3.5 text-accent" />}
                  </li>
                ))}
              </ol>
            </div>
          </BentoCard>

          {/* C — Loyalty */}
          <BentoCard
            className="md:col-span-2"
            icon={<Star className="size-5" />}
            title="Loyalty that runs itself"
            copy="Points land automatically when an order completes — once, never twice. You set the earn and redeem rules."
          >
            <div className="flex items-center gap-5 rounded-2xl border border-border bg-background/70 p-4">
              <div
                className="relative flex size-24 shrink-0 items-center justify-center rounded-full"
                style={{ background: 'conic-gradient(var(--accent) 0 72%, var(--secondary) 72% 100%)' }}
              >
                <div className="flex size-[74px] flex-col items-center justify-center rounded-full bg-card">
                  <span className="font-display text-2xl leading-none font-semibold">45</span>
                  <span className="mt-0.5 text-[0.625rem] text-muted-foreground">points</span>
                </div>
              </div>
              <div className="space-y-2 text-[0.8125rem]">
                <p className="flex items-center gap-1.5 font-medium"><Check className="size-3.5 shrink-0 text-success" /> Auto on completion</p>
                <p className="flex items-center gap-1.5 font-medium"><Check className="size-3.5 shrink-0 text-success" /> Once per order</p>
                <p className="flex items-center gap-1.5 font-medium"><Check className="size-3.5 shrink-0 text-success" /> Redeem rewards</p>
              </div>
            </div>
          </BentoCard>

          {/* D — Analytics */}
          <BentoCard
            className="md:col-span-2"
            icon={<BarChart3 className="size-5" />}
            title="See what’s actually selling"
            copy="Daily, weekly and monthly sales, average order value and product leaders — charted from your real orders."
          >
            <div className="rounded-2xl border border-border bg-background/70 p-4">
              <div className="flex items-baseline justify-between">
                <div>
                  <p className="text-[0.6875rem] text-muted-foreground">Sales this week</p>
                  <p className="font-display text-xl font-semibold tabular-nums">$4,286</p>
                </div>
                <span className="rounded-full bg-success/12 px-2 py-0.5 text-[0.6875rem] font-semibold text-success">+12.4%</span>
              </div>
              <div className="mt-4 flex h-24 items-end gap-2">
                {[42, 58, 50, 74, 66, 92, 80].map((h, i) => (
                  <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                    <span
                      className={cn('w-full rounded-t-md transition-colors', i === 5 ? 'bg-accent' : 'bg-primary/80 group-hover:bg-primary')}
                      style={{ height: `${h * 0.8}%` }}
                    />
                    <span className="text-[0.5625rem] leading-none text-muted-foreground">{['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}</span>
                  </div>
                ))}
              </div>
            </div>
          </BentoCard>

          {/* E — Customers */}
          <BentoCard
            className="md:col-span-2"
            icon={<Users className="size-5" />}
            title="Every guest, remembered"
            copy="Names, phone numbers, spend and visit history build a searchable customer book — so regulars feel like regulars."
          >
            <div className="rounded-2xl border border-border bg-background/70 p-4">
              <div className="flex items-center justify-between">
                <div className="flex -space-x-2.5">
                  {['AS', 'MK', 'RL', 'JP', 'NV'].map((initials, i) => (
                    <span
                      key={initials}
                      className="inline-flex size-9 items-center justify-center rounded-full border-2 border-card text-[0.6875rem] font-semibold text-white"
                      style={{
                        background: ['#E0653B', '#241B16', '#C69A45', '#4E7A5B', '#7B6A5E'][i],
                      }}
                    >
                      {initials}
                    </span>
                  ))}
                </div>
                <span className="rounded-full bg-secondary px-2.5 py-1 text-[0.6875rem] font-semibold">+128</span>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-border bg-card p-3">
                  <dt className="text-[0.6875rem] text-muted-foreground">Returning guests</dt>
                  <dd className="mt-0.5 font-display text-lg font-semibold">68%</dd>
                </div>
                <div className="rounded-xl border border-border bg-card p-3">
                  <dt className="text-[0.6875rem] text-muted-foreground">Avg. order value</dt>
                  <dd className="mt-0.5 font-display text-lg font-semibold">$14.20</dd>
                </div>
              </dl>
            </div>
          </BentoCard>

          {/* F — Themes */}
          <BentoCard
            className="md:col-span-3"
            icon={<Sparkles className="size-5" />}
            title="Twenty art-directed themes"
            copy="From Japanese minimal to Retro Diner — each preset restyles colour, typography, radii and surfaces for your public menu only."
          >
            <div className="grid gap-2.5 sm:grid-cols-2">
              {paletteThemes.map((theme) => (
                <div key={theme.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/70 px-3.5 py-3">
                  <span className="text-[0.8125rem] font-medium">{theme.name}</span>
                  <span className="flex items-center gap-1">
                    {[theme.tokens.background, theme.tokens.primary, theme.tokens.accent, theme.tokens.text].map((color, i) => (
                      <span
                        key={i}
                        className="size-4 rounded-full border border-black/10"
                        style={{ background: color }}
                      />
                    ))}
                  </span>
                </div>
              ))}
            </div>
          </BentoCard>

          {/* G — Security + AI-ready */}
          <BentoCard
            className="md:col-span-3"
            icon={<ShieldCheck className="size-5" />}
            title="Private by architecture"
            copy="Each cafe lives in an isolated workspace. Postgres Row Level Security decides what every request can see — not the front-end."
          >
            <div className="space-y-2.5">
              {[
                { cafe: 'Brew & Bloom', rows: '3,412 rows' },
                { cafe: 'Casa Lumen', rows: '1,087 rows' },
                { cafe: 'Nordic Kaffe', rows: '912 rows' },
              ].map((tenant) => (
                <div key={tenant.cafe} className="flex items-center justify-between rounded-xl border border-border bg-background/70 px-3.5 py-3 text-[0.8125rem]">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <span className="inline-flex size-6 items-center justify-center rounded-lg bg-success/12 text-success">
                      <ShieldCheck className="size-3.5" />
                    </span>
                    {tenant.cafe}
                  </span>
                  <span className="text-xs text-muted-foreground">Isolated · {tenant.rows}</span>
                </div>
              ))}
              <div className="flex items-center gap-2 rounded-xl border border-dashed border-border px-3.5 py-2.5 text-xs text-muted-foreground">
                <Sparkles className="size-3.5 text-accent" />
                AI-ready hooks for insights, feedback analysis &amp; content — bring your own model later.
              </div>
            </div>
          </BentoCard>
        </div>
      </div>
    </section>
  );
}

export { SectionHeading };
