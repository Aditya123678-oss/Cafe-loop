import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { Button } from '@/components/ui/button';

export default function NotFoundPage() {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-background px-5 py-16 text-center">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(60%_55%_at_50%_45%,black,transparent)]" />
      <div className="relative">
        <Logo className="justify-center" />
        <p className="display mt-10 text-[6.5rem] leading-none font-medium tracking-[-0.05em] text-primary/90 sm:text-[9rem]">
          4<span className="text-accent italic">0</span>4
        </p>
        <h1 className="display mt-4 text-2xl tracking-tight sm:text-3xl">This table doesn’t exist.</h1>
        <p className="mx-auto mt-3 max-w-sm text-[0.9375rem] leading-relaxed text-muted-foreground">
          The page you’re looking for may have been moved, or the link has expired. Let’s get you back to something
          delicious.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button size="lg" asChild>
            <Link to="/">
              <ArrowLeft />
              Back to home
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/login">Sign in</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
