import { useMemo, useState } from 'react';
import { Check, Crown, Palette } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  getTheme,
  isDarkTheme,
  THEME_CATEGORIES,
  THEMES,
  type ThemeCategory,
} from '@/features/themes/themes';
import { cn } from '@/lib/utils';
import { PhoneFrame } from './MenuPhonePreview';

type Filter = ThemeCategory | 'All';

export function ThemeShowcase() {
  const [filter, setFilter] = useState<Filter>('All');
  const [selectedId, setSelectedId] = useState<string>('coffee-house');

  const visible = useMemo(
    () => (filter === 'All' ? THEMES : THEMES.filter((theme) => theme.category === filter)),
    [filter],
  );
  const selected = getTheme(selectedId);
  const t = selected.tokens;

  function handleFilter(next: Filter) {
    setFilter(next);
    const nextList = next === 'All' ? THEMES : THEMES.filter((theme) => theme.category === next);
    // Keep the live preview in sync with the visible set.
    if (!nextList.some((theme) => theme.id === selectedId) && nextList[0]) {
      setSelectedId(nextList[0].id);
    }
  }

  return (
    <section id="themes" className="scroll-mt-24 bg-[#17120F] py-20 text-[#F3ECE4] sm:py-28">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[0.6875rem] font-semibold tracking-[0.14em] text-[#E0653B] uppercase">The theme studio</p>
          <h2 className="display mt-3 text-[2.1rem] leading-[1.06] tracking-[-0.03em] sm:text-[2.75rem]">
            Twenty ways to look like <span className="text-[#F08356] italic">you</span>.
          </h2>
          <p className="mt-4 text-[1.0625rem] leading-relaxed text-[#F3ECE4]/60">
            Every theme is a complete art direction — palette, typography, corners and card surfaces. Preview one live
            below; it only ever restyles your public menu.
          </p>
        </div>

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-[360px_1fr] lg:gap-12">
          {/* Live preview */}
          <div className="lg:sticky lg:top-24">
            <div className="relative mx-auto w-fit">
              <div
                className="pointer-events-none absolute -inset-10 -z-0 rounded-full opacity-60 blur-3xl"
                style={{ background: `radial-gradient(circle, ${t.accent}55 0%, transparent 70%)` }}
              />
              <PhoneFrame theme={selected} className="relative" />
            </div>

            <div className="mx-auto mt-8 max-w-[330px] rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p
                    className="text-lg leading-tight"
                    style={{
                      fontFamily: `var(--cafe-font-display), ${t.fontDisplay}`,
                      fontWeight: t.headingWeight,
                      letterSpacing: t.headingTracking,
                      fontStyle: t.headingCase === 'italic' ? 'italic' : 'normal',
                      textTransform: t.headingCase === 'uppercase' ? 'uppercase' : 'none',
                    }}
                  >
                    {selected.name}
                  </p>
                  <p className="mt-1 text-xs text-[#F3ECE4]/55">
                    {selected.category} · {t.headingCase === 'uppercase' ? 'Display caps' : t.headingCase === 'italic' ? 'Display italic' : 'Display title'}
                  </p>
                </div>
                {selected.isPremium && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#C69A45]/18 px-2 py-1 text-[0.625rem] font-semibold text-[#E7C77E]">
                    <Crown className="size-3" />
                    Premium
                  </span>
                )}
              </div>
              <p className="mt-3 text-[0.8125rem] leading-relaxed text-[#F3ECE4]/60">{selected.description}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {(['background', 'primary', 'accent', 'text', 'surface'] as const).map((key) => (
                  <span
                    key={key}
                    title={`${key}: ${t[key]}`}
                    className="size-6 rounded-lg border border-white/15"
                    style={{ background: t[key] }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Picker */}
          <div>
            <Tabs value={filter} onValueChange={(value) => handleFilter(value as Filter)}>
              <TabsList className="h-auto w-full flex-wrap justify-start gap-1 bg-white/[0.06] p-1.5">
                {THEME_CATEGORIES.map((category) => (
                  <TabsTrigger
                    key={category}
                    value={category}
                    className="h-8 flex-none border-0 px-3 text-[0.8125rem] text-[#F3ECE4]/60 hover:text-[#F3ECE4] data-[state=active]:bg-[#F3ECE4] data-[state=active]:text-[#17120F]"
                  >
                    {category}
                    {category !== 'All' && (
                      <span className="ml-0.5 text-[0.6875rem] tabular-nums opacity-60">
                        {THEMES.filter((theme) => theme.category === category).length}
                      </span>
                    )}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {visible.map((theme) => {
                const active = theme.id === selectedId;
                const dark = isDarkTheme(theme);
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setSelectedId(theme.id)}
                    aria-pressed={active}
                    className={cn(
                      'group relative overflow-hidden rounded-2xl border text-left transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#E0653B]',
                      active
                        ? 'border-[#E0653B] ring-2 ring-[#E0653B]/35'
                        : 'border-white/10 hover:-translate-y-0.5 hover:border-white/25',
                    )}
                  >
                    {/* Mini live render */}
                    <div
                      className="relative h-[92px] p-3"
                      style={{ background: theme.tokens.background, backgroundImage: theme.tokens.backgroundImage }}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="text-[0.9375rem] leading-none"
                          style={{
                            fontFamily: theme.tokens.fontDisplay,
                            color: theme.tokens.text,
                            fontWeight: theme.tokens.headingWeight,
                            letterSpacing: theme.tokens.headingTracking,
                            textTransform: theme.tokens.headingCase === 'uppercase' ? 'uppercase' : 'none',
                            fontStyle: theme.tokens.headingCase === 'italic' ? 'italic' : 'normal',
                          }}
                        >
                          Aa
                        </span>
                        <span className="flex gap-1">
                          <span className="size-2.5 rounded-full" style={{ background: theme.tokens.primary }} />
                          <span className="size-2.5 rounded-full" style={{ background: theme.tokens.accent }} />
                        </span>
                      </div>
                      <div
                        className="absolute right-3 bottom-3 left-3 flex items-center justify-between px-2.5 py-1.5"
                        style={{
                          background: theme.tokens.surface,
                          border: `1px solid ${theme.tokens.border}`,
                          borderRadius: Math.min(theme.tokens.radius, 10),
                        }}
                      >
                        <span className="flex items-center gap-1">
                          <span className="size-1.5 rounded-full" style={{ background: theme.tokens.accent }} />
                          <span className="block h-1.5 w-8 rounded-full" style={{ background: theme.tokens.text, opacity: 0.7 }} />
                        </span>
                        <span
                          className="px-1.5 py-0.5 text-[0.5rem] font-bold"
                          style={{
                            background: theme.tokens.primary,
                            color: theme.tokens.primaryText,
                            borderRadius: Math.min(theme.tokens.radius, 6),
                          }}
                        >
                          + Add
                        </span>
                      </div>
                    </div>
                    <div
                      className="flex items-center justify-between gap-2 border-t px-3 py-2.5"
                      style={{
                        background: dark ? '#1d1a18' : '#ffffff',
                        borderColor: dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                      }}
                    >
                      <span className="truncate text-[0.8125rem] font-medium" style={{ color: dark ? '#F3ECE4' : '#1B1512' }}>
                        {theme.name}
                      </span>
                      {active ? (
                        <span className="inline-flex size-4.5 shrink-0 items-center justify-center rounded-full bg-[#E0653B] text-white">
                          <Check className="size-3" strokeWidth={3} />
                        </span>
                      ) : theme.isPremium ? (
                        <Crown className="size-3.5 shrink-0" style={{ color: dark ? '#C9A227' : '#B08D57' }} />
                      ) : null}
                    </div>
                    {/* readability note for dark swatch footer */}
                    <span className="sr-only">
                      {theme.name}: {theme.category} theme, {dark ? 'dark' : 'light'} palette
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="inline-flex items-start gap-2.5 text-[0.8125rem] leading-relaxed text-[#F3ECE4]/60">
                <Palette className="mt-0.5 size-4 shrink-0 text-[#F08356]" />
                Preview uses a sample menu. When you apply a theme, your dishes, prices, logo and photography stay exactly
                as they are — only the look changes.
              </p>
              <span className="shrink-0 rounded-full border border-white/10 px-3 py-1 text-[0.6875rem] font-semibold text-[#F3ECE4]/80">
                {visible.length} of {THEMES.length} themes
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
