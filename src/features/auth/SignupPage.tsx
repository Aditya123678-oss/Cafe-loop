import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Check, Loader2, MailCheck, Store, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { resolveHome } from './auth-context';
import { AuthLayout, AuthPage } from './AuthLayout';
import { FormError, FormField } from './FormField';
import { PasswordInput } from './PasswordInput';
import { signupSchema, type SignupValues } from './schemas';
import { useAuth } from './useAuth';

export default function SignupPage() {
  return (
    <AuthPage>
      <SignupForm />
    </AuthPage>
  );
}

function SignupForm() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [awaitingEmail, setAwaitingEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      intent: 'owner',
      acceptTerms: false,
    },
  });

  const intent = useWatch({ control, name: 'intent' });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setSubmitting(true);
    const result = await signUp({
      email: values.email,
      password: values.password,
      fullName: values.fullName,
      intent: values.intent,
    });
    setSubmitting(false);

    if (result.error) {
      setFormError(result.error);
      return;
    }
    if (result.needsEmailConfirmation) {
      setAwaitingEmail(values.email.trim());
      return;
    }
    navigate(resolveHome(result.role), { replace: true });
  });

  if (awaitingEmail) {
    return (
      <AuthLayout
        title="Check your inbox."
        subtitle={
          <>
            We sent a confirmation link to <span className="font-medium text-foreground">{awaitingEmail}</span>. Click it
            to activate your account, then sign in.
          </>
        }
        footer={
          <Link to="/login" className="font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground">
            Back to sign in
          </Link>
        }
      >
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="inline-flex size-11 items-center justify-center rounded-xl bg-accent/12 text-accent">
            <MailCheck className="size-5" />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Didn&apos;t get it? Check spam, or try signing up again in a few minutes. The link expires after a short
            while for your security.
          </p>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Start your loop."
      subtitle="Create a free account. Cafe owners get a private workspace; guests get a home for their points."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <FormError message={formError} />

        <fieldset>
          <legend className="mb-2 text-[0.8125rem] leading-none font-medium">I&apos;m signing up as</legend>
          <div className="grid grid-cols-2 gap-2.5">
            <IntentCard
              selected={intent === 'owner'}
              icon={<Store className="size-4" />}
              title="Cafe owner"
              copy="Launch a workspace"
              onClick={() => setValue('intent', 'owner', { shouldValidate: true })}
            />
            <IntentCard
              selected={intent === 'customer'}
              icon={<UserRound className="size-4" />}
              title="Guest"
              copy="Earn loyalty points"
              onClick={() => setValue('intent', 'customer', { shouldValidate: true })}
            />
          </div>
        </fieldset>

        <FormField id="fullName" label="Full name" error={errors.fullName?.message}>
          <Input
            id="fullName"
            autoComplete="name"
            placeholder="Aarav Sharma"
            aria-invalid={Boolean(errors.fullName)}
            {...register('fullName')}
          />
        </FormField>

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

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            id="password"
            label="Password"
            error={errors.password?.message}
            hint="8+ characters, with a letter and a number."
          >
            <PasswordInput
              id="password"
              autoComplete="new-password"
              placeholder="Create a password"
              aria-invalid={Boolean(errors.password)}
              {...register('password')}
            />
          </FormField>
          <FormField id="confirmPassword" label="Confirm password" error={errors.confirmPassword?.message}>
            <PasswordInput
              id="confirmPassword"
              autoComplete="new-password"
              placeholder="Repeat password"
              aria-invalid={Boolean(errors.confirmPassword)}
              {...register('confirmPassword')}
            />
          </FormField>
        </div>

        <div className="space-y-1.5">
          <Controller
            control={control}
            name="acceptTerms"
            render={({ field }) => (
              <label htmlFor="acceptTerms" className="flex cursor-pointer items-start gap-2.5 text-[0.8125rem] leading-snug text-muted-foreground">
                <Checkbox
                  id="acceptTerms"
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                  aria-invalid={Boolean(errors.acceptTerms)}
                  className="mt-0.5"
                />
                <span>
                  I agree to the{' '}
                  <Link to="/terms" className="font-medium text-foreground underline decoration-border underline-offset-2">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy" className="font-medium text-foreground underline decoration-border underline-offset-2">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
            )}
          />
          {errors.acceptTerms?.message && (
            <p role="alert" className="text-[0.8125rem] font-medium text-destructive">
              {errors.acceptTerms.message}
            </p>
          )}
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="animate-spin" />
              Creating your account…
            </>
          ) : (
            <>
              Create free account
              <ArrowRight />
            </>
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}

function IntentCard({
  selected,
  icon,
  title,
  copy,
  onClick,
}: {
  selected: boolean;
  icon: React.ReactNode;
  title: string;
  copy: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        'group relative flex cursor-pointer flex-col items-start rounded-xl border px-3.5 py-3 text-left transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
        selected
          ? 'border-primary bg-primary text-primary-foreground shadow-[var(--shadow-soft)]'
          : 'border-border bg-card text-foreground hover:border-foreground/25 hover:bg-secondary/40',
      )}
    >
      <span
        className={cn(
          'mb-2 inline-flex size-8 items-center justify-center rounded-lg',
          selected ? 'bg-white/12 text-primary-foreground' : 'bg-secondary text-foreground',
        )}
      >
        {icon}
      </span>
      <span className="text-sm font-semibold">{title}</span>
      <span className={cn('text-xs', selected ? 'text-primary-foreground/70' : 'text-muted-foreground')}>{copy}</span>
      {selected && (
        <span className="absolute top-3 right-3 inline-flex size-4.5 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <Check className="size-3" strokeWidth={3} />
        </span>
      )}
    </button>
  );
}
