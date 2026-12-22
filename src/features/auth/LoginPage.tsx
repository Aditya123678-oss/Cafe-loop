import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { resolveHome } from './auth-context';
import { AuthLayout, AuthPage } from './AuthLayout';
import { FormError, FormField } from './FormField';
import { PasswordInput } from './PasswordInput';
import { loginSchema, type LoginValues } from './schemas';
import { useAuth } from './useAuth';

export default function LoginPage() {
  return (
    <AuthPage>
      <LoginForm />
    </AuthPage>
  );
}

function LoginForm() {
  const { signIn, session, role, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // Once a session exists (including one restored on page load), route the user home.
  useEffect(() => {
    if (loading || !session) return;
    const target = from && isAllowedPath(from, role) ? from : resolveHome(role);
    navigate(target, { replace: true });
  }, [loading, session, role, from, navigate]);

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setSubmitting(true);
    const result = await signIn(values.email, values.password);
    setSubmitting(false);
    if (result.error) {
      setFormError(result.error);
      return;
    }
    if (!result.role) {
      setFormError(
        'Signed in, but your profile could not be loaded. Make sure the database schema has been applied.',
      );
    }
  });

  return (
    <AuthLayout
      title="Welcome back."
      subtitle="Sign in to manage your cafe, follow live orders and keep your regulars coming back."
      footer={
        <>
          New to CafeLoop?{' '}
          <Link to="/signup" className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <FormError message={formError} />

        <FormField id="email" label="Email address" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@cafe.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
            {...register('email')}
          />
        </FormField>

        <FormField
          id="password"
          label="Password"
          error={errors.password?.message}
          action={
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              Forgot password?
            </Link>
          }
        >
          <PasswordInput
            id="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'password-error' : undefined}
            {...register('password')}
          />
        </FormField>

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="animate-spin" />
              Signing in…
            </>
          ) : (
            <>
              Sign in
              <ArrowRight />
            </>
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}

function isAllowedPath(path: string, role: ReturnType<typeof useAuth>['role']): boolean {
  if (!path.startsWith('/') || path.startsWith('//')) return false;
  if (role === 'super_admin') return path.startsWith('/admin');
  if (role === 'cafe_owner' || role === 'staff') return path.startsWith('/app');
  if (role === 'customer') return path.startsWith('/account');
  return path === '/onboarding';
}
