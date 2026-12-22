import type { ComponentType } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { RequireAuth } from '@/features/auth/guards';
import LandingPage from '@/features/landing/LandingPage';
import type { UserRole } from '@/types';

/**
 * Route map.
 *
 * Public:   /  /cafe/:slug  /login  /signup  /forgot-password  /reset-password  /terms  /privacy
 * Owner:    /app        (cafe_owner, staff)
 * Admin:    /admin      (super_admin)
 * Guest:    /account    (customer)
 * Setup:    /onboarding (any authenticated account without a workspace)
 *
 * Everything except the marketing landing page is code-split, so first paint
 * only downloads what a visitor needs. Guards here are UX only — the real
 * boundary is Postgres Row Level Security.
 */

type PageLoader = () => Promise<{ default: ComponentType }>;

function page(loader: PageLoader) {
  return async () => ({ Component: (await loader()).default });
}

function guarded(allow: UserRole[] | undefined, loader: PageLoader) {
  return async () => {
    const Page = (await loader()).default;
    return {
      Component: () => (
        <RequireAuth allow={allow}>
          <Page />
        </RequireAuth>
      ),
    };
  };
}

export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },

  // Authentication
  { path: '/login', lazy: page(() => import('@/features/auth/LoginPage')) },
  { path: '/signup', lazy: page(() => import('@/features/auth/SignupPage')) },
  { path: '/forgot-password', lazy: page(() => import('@/features/auth/ForgotPasswordPage')) },
  { path: '/reset-password', lazy: page(() => import('@/features/auth/ResetPasswordPage')) },

  // Authenticated surfaces
  {
    path: '/onboarding',
    lazy: guarded(undefined, () => import('@/features/onboarding/OnboardingPage')),
  },
  {
    path: '/app',
    lazy: guarded(['cafe_owner', 'staff'], () => import('@/features/dashboard/OwnerWorkspacePage')),
  },
  {
    path: '/admin',
    lazy: guarded(['super_admin'], () => import('@/features/admin/AdminConsolePage')),
  },
  {
    path: '/account',
    lazy: guarded(['customer'], () => import('@/features/account/GuestAccountPage')),
  },

  // Nested dashboard paths fall back to the workspace root for now; later
  // phases replace these with real child routes.
  { path: '/app/*', element: <Navigate to="/app" replace /> },
  { path: '/admin/*', element: <Navigate to="/admin" replace /> },
  { path: '/account/*', element: <Navigate to="/account" replace /> },

  // Public QR menu
  { path: '/cafe/:slug', lazy: page(() => import('@/features/public-menu/PublicMenuScaffold')) },

  // Legal
  {
    path: '/terms',
    lazy: async () => {
      const { default: LegalPage } = await import('@/features/legal/LegalPage');
      return {
        Component: () => (
          <div className="contents">
            <LegalPage kind="terms" />
          </div>
        ),
      };
    },
  },
  {
    path: '/privacy',
    lazy: async () => {
      const { default: LegalPage } = await import('@/features/legal/LegalPage');
      return {
        Component: () => (
          <div className="contents">
            <LegalPage kind="privacy" />
          </div>
        ),
      };
    },
  },

  { path: '*', lazy: page(() => import('@/pages/NotFoundPage')) },
]);
