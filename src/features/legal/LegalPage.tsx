import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { Button } from '@/components/ui/button';

const CONTENT = {
  terms: {
    title: 'Terms of Service',
    updated: 'Last updated: 22 December 2026',
    sections: [
      {
        heading: '1. The service',
        body: 'CafeLoop provides a hosted platform that lets cafes publish digital menus, accept orders at the table and run loyalty programmes. By creating an account you agree to these terms on behalf of yourself and, where applicable, the cafe you represent.',
      },
      {
        heading: '2. Accounts and roles',
        body: 'You are responsible for the accuracy of the information in your workspace and for keeping your credentials secure. Cafe owners may invite staff to their workspace; staff can only act within that cafe. Platform administrator accounts are provisioned by CafeLoop and cannot be self-assigned.',
      },
      {
        heading: '3. Your content',
        body: 'You keep ownership of the menus, prices, photographs and branding you upload. You grant CafeLoop the limited licence needed to display that content to your guests and operate the service.',
      },
      {
        heading: '4. Orders and payments',
        body: 'CafeLoop transmits orders from guests to your workspace and shows their status. Payment for food and drink is collected by the cafe unless a payment integration is explicitly enabled for your workspace. CafeLoop does not process card payments by default.',
      },
      {
        heading: '5. Acceptable use',
        body: 'Do not misuse the service, attempt to access another cafe’s data, upload unlawful content, or interfere with the platform’s security features. We may suspend accounts that put guests or other cafes at risk.',
      },
      {
        heading: '6. Availability and changes',
        body: 'We work to keep CafeLoop available and secure, but the service is provided “as is”. We may update these terms and will notify workspace owners of material changes before they take effect.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'Last updated: 22 December 2026',
    sections: [
      {
        heading: '1. What we collect',
        body: 'For account holders: name, email address, hashed password and role. For guests who place an order: the name, phone number and table number they enter, and the items they order. For cafes: the menu, branding and settings they configure.',
      },
      {
        heading: '2. How we use it',
        body: 'To operate your workspace, show your menu to guests, route orders to the right cafe, calculate loyalty points and produce analytics for that cafe. We do not sell personal data.',
      },
      {
        heading: '3. Who can see it',
        body: 'Data is partitioned per cafe using database Row Level Security. A cafe owner can see only their own cafe’s customers and orders. CafeLoop staff access production data only for support or security incidents, under least-privilege controls.',
      },
      {
        heading: '4. Where it is stored',
        body: 'Account, menu, order and loyalty data are stored in a managed PostgreSQL database provided by Supabase, with encryption in transit and at rest. Session tokens are stored in your browser and never contain your password.',
      },
      {
        heading: '5. Your choices',
        body: 'You may request access to, correction of, or deletion of your personal data by contacting the cafe you ordered from or CafeLoop support. Deleting your account removes your profile and sign-in credentials.',
      },
    ],
  },
} as const;

export default function LegalPage({ kind }: { kind: 'terms' | 'privacy' }) {
  const doc = CONTENT[kind];

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border/70">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-5 py-5 sm:px-8">
          <Link to="/" aria-label="CafeLoop home" className="rounded-lg">
            <Logo />
          </Link>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/">
              <ArrowLeft />
              Back to home
            </Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
        <p className="eyebrow">Legal</p>
        <h1 className="display mt-3 text-[2.4rem] leading-[1.05] tracking-[-0.03em] sm:text-[3rem]">{doc.title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">{doc.updated}</p>

        <div className="mt-10 space-y-9">
          {doc.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-lg font-semibold tracking-[-0.01em]">{section.heading}</h2>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted-foreground">{section.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">
          Questions about this document? Reach the CafeLoop team from your workspace settings once your account is set up.
        </div>
      </main>
    </div>
  );
}
