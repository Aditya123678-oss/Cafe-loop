import type { CSSProperties } from 'react';
import { Plus, ShoppingBag } from 'lucide-react';
import { themeCssVars, luminance, type CafeTheme } from '@/features/themes/themes';

interface PreviewItem {
  name: string;
  desc: string;
  price: string;
  veg: boolean;
  emoji: string;
  tag?: string;
}

const PREVIEW_ITEMS: PreviewItem[] = [
  { name: 'Signature Cappuccino', desc: 'Double shot, velvet microfoam', price: '$4.50', veg: true, emoji: '☕', tag: 'Popular' },
  { name: 'Almond Croissant', desc: 'Twice-baked, frangipane centre', price: '$3.75', veg: true, emoji: '🥐' },
  { name: 'Truffle Mushroom Toast', desc: 'Sourdough, thyme, aged parmesan', price: '$9.50', veg: false, emoji: '🍞' },
  { name: 'Pistachio Basque', desc: 'Burnt cheesecake, sea salt', price: '$6.00', veg: true, emoji: '🍰' },
];

interface MenuPhonePreviewProps {
  theme: CafeTheme;
  className?: string;
  /** Number of product rows to render (defaults to 3). */
  items?: number;
}

/**
 * A faithful miniature of the public QR menu, rendered entirely from a theme's
 * tokens. Used on the landing page and in the theme picker preview.
 */
export function MenuPhonePreview({ theme, className, items = 3 }: MenuPhonePreviewProps) {
  const t = theme.tokens;
  const lightHeaderText = luminance(t.headerTint) > 0.55;
  const vars = themeCssVars(theme) as CSSProperties;
  const visibleItems = PREVIEW_ITEMS.slice(0, items);

  return (
    <div
      className={className}
      style={{ ...vars, fontFamily: 'var(--cafe-font-body)' }}
      aria-hidden="true"
    >
      <div
        className="relative overflow-hidden rounded-[2.1rem]"
        style={{ background: 'var(--cafe-bg)', backgroundImage: 'var(--cafe-bg-image)', color: t.text }}
      >
        {/* Cover / header */}
        <div className="relative px-4 pt-4 pb-4" style={{ background: t.headerTint, color: lightHeaderText ? '#1b1512' : '#ffffff' }}>
          <div className="flex items-center justify-between text-[10px] font-medium opacity-80">
            <span>9:41</span>
            <span className="tracking-[0.12em] uppercase">Digital menu</span>
          </div>
          <div className="mt-4 flex items-end justify-between gap-2">
            <div>
              <p
                className="text-[1.35rem] leading-tight"
                style={{
                  fontFamily: 'var(--cafe-font-display)',
                  fontWeight: t.headingWeight,
                  letterSpacing: t.headingTracking,
                  textTransform: t.headingCase === 'uppercase' ? 'uppercase' : 'none',
                  fontStyle: t.headingCase === 'italic' ? 'italic' : 'normal',
                }}
              >
                Brew & Bloom
              </p>
              <p className="mt-0.5 text-[10.5px] opacity-75">12 Rose Lane · Open until 11 pm</p>
            </div>
            <span className="mb-0.5 inline-flex shrink-0 items-center gap-1 rounded-full bg-black/15 px-2 py-1 text-[9.5px] font-semibold">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              Open
            </span>
          </div>
        </div>

        {/* Category chips */}
        <div className="flex gap-1.5 overflow-hidden px-4 pt-4 pb-1">
          {['All', 'Coffee', 'Bakes', 'Brunch'].map((label, index) => (
            <span
              key={label}
              className="shrink-0 px-2.5 py-1 text-[10px] font-semibold"
              style={{
                borderRadius: Math.max(t.radius - 4, 2),
                background: index === 0 ? t.primary : t.chip,
                color: index === 0 ? t.primaryText : t.chipText,
                textTransform: t.labelUppercase ? 'uppercase' : 'none',
                letterSpacing: t.labelUppercase ? '0.08em' : '0',
              }}
            >
              {label}
            </span>
          ))}
        </div>

        {/* Product list */}
        <div className="space-y-2.5 px-4 pt-3 pb-24">
          {visibleItems.map((item) => (
            <div
              key={item.name}
              className="flex gap-3 p-2"
              style={{
                background: t.surface,
                borderRadius: 'var(--cafe-radius)',
                border: 'var(--cafe-border-width) solid var(--cafe-border)',
                boxShadow: t.shadow === 'none' ? undefined : t.shadow,
              }}
            >
              <div
                className="relative flex size-[58px] shrink-0 items-center justify-center text-[1.6rem]"
                style={{
                  borderRadius: Math.max(t.radius - 2, 4),
                  background: `linear-gradient(140deg, ${t.chip}, ${t.accent}22)`,
                }}
              >
                <span>{item.emoji}</span>
              </div>
              <div className="min-w-0 flex-1 py-0.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-[12.5px] leading-tight font-semibold" style={{ color: t.text }}>
                    {item.name}
                  </p>
                </div>
                <p className="mt-0.5 line-clamp-1 text-[10.5px] leading-snug" style={{ color: t.muted }}>
                  {item.desc}
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="inline-flex size-3 items-center justify-center border"
                      style={{ borderColor: item.veg ? '#1f8a4c' : '#b42318', borderRadius: 2 }}
                    >
                      {item.veg ? (
                        <span className="size-1.5 rounded-full bg-[#1f8a4c]" />
                      ) : (
                        <span className="size-0 border-x-[3px] border-b-[5px] border-x-transparent border-b-[#b42318]" />
                      )}
                    </span>
                    <span className="text-[12px] font-bold tabular-nums" style={{ color: t.price }}>
                      {item.price}
                    </span>
                  </div>
                  <span
                    className="inline-flex size-6 items-center justify-center"
                    style={{
                      background: t.primary,
                      color: t.primaryText,
                      borderRadius: Math.max(t.radius - 6, 3),
                    }}
                  >
                    <Plus className="size-3.5" strokeWidth={2.6} />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Sticky cart bar */}
        <div
          className="absolute inset-x-0 bottom-0 px-4 pt-8 pb-4"
          style={{ background: `linear-gradient(to top, ${t.background} 55%, transparent)` }}
        >
          <div
            className="flex items-center justify-between px-3 py-2.5"
            style={{
              background: t.primary,
              color: t.primaryText,
              borderRadius: Math.max(t.radius - 2, 4),
              boxShadow: '0 12px 24px -14px rgb(0 0 0 / 0.5)',
            }}
          >
            <span className="inline-flex items-center gap-2 text-[11.5px] font-semibold">
              <ShoppingBag className="size-3.5" />
              View order
            </span>
            <span className="text-[10.5px] font-semibold opacity-80">3 items · $17.75</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Device frame wrapper around the preview. */
export function PhoneFrame({ theme, className, items }: MenuPhonePreviewProps) {
  return (
    <div
      className={
        'relative mx-auto w-[284px] rounded-[2.6rem] border-[8px] border-[#191411] bg-[#191411] shadow-[0_50px_90px_-38px_rgb(20_12_6/0.6),0_18px_36px_-20px_rgb(20_12_6/0.4)] ' +
        (className ?? '')
      }
    >
      <div className="pointer-events-none absolute top-3 left-1/2 z-10 h-[17px] w-[72px] -translate-x-1/2 rounded-full bg-[#191411]" />
      <MenuPhonePreview theme={theme} items={items} />
    </div>
  );
}
