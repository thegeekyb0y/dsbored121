import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section className="border-b border-line">
      <div className="mx-auto w-full max-w-content px-6 py-20 md:py-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-hero border border-line bg-surface px-6 py-16 text-center shadow-lift sm:px-12 md:py-20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-24 -top-24 size-[28rem] rounded-full bg-[radial-gradient(circle,var(--accent-vivid),transparent_65%)] opacity-[0.18] blur-[90px] dark:opacity-[0.3]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-32 -right-20 size-[26rem] rounded-full bg-[radial-gradient(circle,var(--accent-vivid-2),transparent_65%)] opacity-[0.14] blur-[90px] dark:opacity-[0.22]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--accent-vivid),var(--accent-vivid-2),transparent)]"
            />

            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-pill border border-line bg-surface-2 px-3 py-1 text-label text-text-2">
                <Sparkles className="size-3.5 text-accent-vivid" />
                Free to use
              </span>

              <h2 className="mx-auto mt-5 max-w-2xl text-balance text-display-2 font-semibold text-text">
                Your next session starts with one click
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-body text-text-2">
                Sign in with Google, open a room, and let the timer do the rest.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Magnetic>
                  <Link href="/dashboard" className={buttonVariants({ variant: "glow", size: "lg" })}>
                    Start studying
                    <ArrowRight />
                  </Link>
                </Magnetic>
                <Link
                  href="#features"
                  className={buttonVariants({ variant: "ghost", size: "lg" })}
                >
                  See features
                </Link>
              </div>

              <p className="mt-6 text-mono text-text-3">
                No credit card. No setup wizard. Just a timer.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
