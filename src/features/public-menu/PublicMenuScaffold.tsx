import { Link, useParams } from 'react-router-dom';
import type { CSSProperties } from 'react';
import { ArrowLeft, QrCode } from 'lucide-react';
import { DEFAULT_THEME_ID, getTheme, themeCssVars } from '@/features/themes/themes';

/**
 * Public menu placeholder. Phase 6 replaces this with the live, themeable
 * menu fetched by cafe slug. It already renders in the default theme to prove
 * the theming layer is scoped to the page.
 */
export default function PublicMenuScaffold() {
  const { slug = '' } = useParams<{ slug: string }>();
  const theme = getTheme(DEFAULT_THEME_ID);
  const style = {
    ...themeCssVars(theme),
    fontFamily: 'var(--cafe-font-body)',
    background: 'var(--cafe-bg)',
    backgroundImage: 'var(--cafe-bg-image)',
    color: theme.tokens.text,
  } as CSSProperties;

  return (
    <div className="flex min-h-dvh flex-col" style={style}>
      <header
        className="px-5 py-6 sm:px-8"
        style={{ background: theme.tokens.headerTint, color: '#FBF3E7' }}
      >
        <p className="text-[0.6875rem] font-semibold tracking-[0.14em] uppercase opacity-70">CafeLoop digital menu</p>
        <h1
          className="mt-2 text-3xl leading-tight"
          style={{
            fontFamily: 'var(--cafe-font-display)',
            fontWeight: theme.tokens.headingWeight,
            letterSpacing: theme.tokens.headingTracking,
          }}
        >
          {slug.replace(/-/g, ' ') || 'Your cafe'}
        </h1>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-16">
        <div
          className="w-full max-w-md p-7 text-center"
          style={{
            background: theme.tokens.surface,
            border: '1px solid var(--cafe-border)',
            borderRadius: 'var(--cafe-radius)',
            boxShadow: theme.tokens.shadow,
          }}
        >
          <span
            className="mx-auto mb-5 inline-flex size-12 items-center justify-center"
            style={{ background: theme.tokens.chip, color: theme.tokens.chipText, borderRadius: 'var(--cafe-radius)' }}
          >
            <QrCode className="size-5" />
          </span>
          <h2 className="text-xl font-semibold" style={{ fontFamily: 'var(--cafe-font-display)' }}>
            This menu is being plated.
          </h2>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: theme.tokens.muted }}>
            The live QR menu for <strong style={{ color: theme.tokens.text }}>/{slug}</strong> arrives in Phase 6.
            Categories, dishes, prices and the cart will render right here, styled by this cafe’s chosen theme.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold"
            style={{ background: theme.tokens.primary, color: theme.tokens.primaryText, borderRadius: 'var(--cafe-radius)' }}
          >
            <ArrowLeft className="size-4" />
            Back to CafeLoop
          </Link>
        </div>
      </main>
    </div>
  );
}
