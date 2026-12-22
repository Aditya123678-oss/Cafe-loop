import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function CtaBand() {
  return (
    <section className="pb-20 sm:pb-28">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="grain relative overflow-hidden rounded-[2.25rem] bg-[#17120F] px-6 py-14 text-center text-[#F3ECE4] sm:px-12 sm:py-20">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(55% 70% at 50% 0%, rgb(224 101 59 / 0.35) 0%, transparent 65%), radial-gradient(40% 55% at 100% 100%, rgb(198 154 69 / 0.2) 0%, transparent 70%)',
            }}
          />
          <div className="relative mx-auto max-w-2xl">
            <p className="text-[0.6875rem] font-semibold tracking-[0.14em] text-[#F08356] uppercase">Ready when you are</p>
            <h2 className="display mt-4 text-[2.25rem] leading-[1.04] tracking-[-0.03em] sm:text-[3.25rem]">
              Close the loop on your cafe today.
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-[1.0625rem] leading-relaxed text-[#F3ECE4]/65">
              Set up your workspace, publish your menu and print your first QR code this afternoon. Free to start —
              your regulars will thank you.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button size="lg" variant="accent" className="h-13 px-7 text-base" asChild>
                <Link to="/signup">
                  Create your workspace
                  <ArrowRight />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="ghost"
                className="h-13 px-6 text-base text-[#F3ECE4] hover:bg-white/10 hover:text-[#F3ECE4]"
                asChild
              >
                <Link to="/login">Sign in</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
