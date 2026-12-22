import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Loader2, MailCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthLayout, AuthPage } from './AuthLayout';
import { FormError, FormField } from './FormField';
import { forgotPasswordSchema, type ForgotPasswordValues } from './schemas';
import { useAuth } from './useAuth';

export default function ForgotPasswordPage() {
  return (
    <AuthPage>
      <ForgotPasswordForm />
    </AuthPage>
  );
}

function ForgotPasswordForm() {
  const { sendPasswordReset } = useAuth();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setSubmitting(true);
    const result = await sendPasswordReset(values.email);
    setSubmitting(false);
    if (result.error) {
      setFormError(result.error);
      return;
    }
    setSentTo(values.email.trim());
  });

  return (
    <AuthLayout
      title={sentTo ? 'Check your inbox.' : 'Reset your password.'}
      subtitle={
        sentTo ? (
          <>
            If an account exists for <span className="font-medium text-foreground">{sentTo}</span>, a secure reset link
            is on its way. It expires shortly, so use it soon.
          </>
        ) : (
          'Enter the email you signed up with and we’ll send you a secure link to choose a new password.'
        )
      }
      footer={
        <Link to="/login" className="inline-flex items-center gap-1.5 font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground">
          <ArrowLeft className="size-3.5" />
          Back to sign in
        </Link>
      }
    >
      {sentTo ? (
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="inline-flex size-11 items-center justify-center rounded-xl bg-accent/12 text-accent">
            <MailCheck className="size-5" />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            The link can only be used once. If it doesn&apos;t arrive within a few minutes, check your spam folder or
            try again.
          </p>
          <Button variant="outline" className="mt-5" onClick={() => setSentTo(null)}>
            Use a different email
          </Button>
        </div>
      ) : (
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
              {...register('email')}
            />
          </FormField>
          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="animate-spin" />
                Sending link…
              </>
            ) : (
              <>
                Send reset link
                <ArrowRight />
              </>
            )}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
