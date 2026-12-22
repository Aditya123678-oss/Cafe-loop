import { CtaBand } from './CtaBand';
import { Features } from './Features';
import { Hero } from './Hero';
import { HowItWorks } from './HowItWorks';
import { LandingFooter } from './LandingFooter';
import { LandingNav } from './LandingNav';
import { Pricing } from './Pricing';
import { ThemeShowcase } from './ThemeShowcase';

export default function LandingPage() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-background">
      <a
        href="#main"
        className="sr-only z-[60] rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Skip to content
      </a>
      <LandingNav />
      <main id="main">
        <Hero />
        <Features />
        <HowItWorks />
        <ThemeShowcase />
        <Pricing />
        <CtaBand />
      </main>
      <LandingFooter />
    </div>
  );
}
