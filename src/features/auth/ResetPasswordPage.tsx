import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, KeyRound, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { resolveHome } from './auth-context';
import { AuthLayout, AuthPage } from './AuthLayout';
import { FormError, FormField } from './FormField';
import { PasswordInput } from './PasswordInput';
import { resetPasswordSchema, type ResetPasswordValues } from './schemas';
import { useAuth } from './useAuth';

export default function ResetPasswordPage() {
  return (
    <AuthPage allowAuthenticated>
      <ResetPasswordForm />
    </AuthPage>
  );
}

function ResetPasswordForm() {
  const { updatePassword, session, role } = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setSubmitting(true);
    const result = await updatePassword(values.password);
    setSubmitting(false);
    if (result.error) {
      setFormError(result.error);
      return;
    }
    navigate(resolveHome(role), { replace: true });
  });

  // The recovery link signs the user in with a short-lived session before this form renders.
  if (!session) {
    return (
      <AuthLayout
        title="This link has expired."
        subtitle="Password reset links are single-use and time-limited. Request a fresh one to continue."
        footer={
          <Link to="/login" className="font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground">
            Back to sign in
          </Link>
        }
      >
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="inline-flex size-11 items-center justify-center rounded-xl bg-warning/12 text-warning">
            <KeyRound className="size-5" />
          </div>
          <Button asChild size="lg" className="mt-5 w-full">
            <Link to="/forgot-password">
              Request a new link
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Choose a new password."
      subtitle="Pick something strong you haven’t used before. You’ll stay signed in on this device."
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <FormError message={formError} />
        <FormField
          id="password"
          label="New password"
          error={errors.password?.message}
          hint="8+ characters, with a letter and a number."
        >
          <PasswordInput
            id="password"
            autoComplete="new-password"
            placeholder="New password"
            aria-invalid={Boolean(errors.password)}
            {...register('password')}
          />
        </FormField>
        <FormField id="confirmPassword" label="Confirm new password" error={errors.confirmPassword?.message}>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            placeholder="Repeat new password"
            aria-invalid={Boolean(errors.confirmPassword)}
            {...register('confirmPassword')}
          />
        </FormField>
        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="animate-spin" />
              Updating password…
            </>
          ) : (
            <>
              Update password
              <ArrowRight />
            </>
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}
