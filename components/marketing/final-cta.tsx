import Link from "next/link";
import { ArrowRight, Sparkles } from "kubai-icons-react/line";

import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function FinalCta() {
  return (
    <section className="border-b border-line">
      <div className="mx-auto w-full max-w-content px-6 py-20 md:py-24">
        <Reveal>
          <div
            className="relative overflow-hidden rounded-hero border border-white/20 px-6 py-16 text-center sm:px-12 md:py-20"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(4,16,28,0.3), rgba(4,16,28,0.3)), linear-gradient(180deg, #0b4a7a 0%, #0e7ce0 45%, #2e9bff 100%)",
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-28 -top-32 size-[24rem] rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(34,211,238,0.35), transparent 65%)",
              }}
            />

            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-pill border border-white/25 bg-white/10 px-3 py-1 text-label text-white/85">
                <Sparkles className="size-3.5 text-[#9fd3ff]" />
                Free to use
              </span>

              <h2 className="mx-auto mt-5 max-w-2xl text-balance text-display-2 font-semibold text-white">
                Your next session starts with one click
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-body text-white/75">
                Sign in with Google, open a room, and let the timer do the rest.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Magnetic>
                  <Link
                    href="/dashboard"
                    className={cn(
                      buttonVariants({ variant: "glow", size: "lg" }),
                      "[--cta-from:#ffffff] [--cta-to:#eef7ff] [--cta-ink:#04101c]"
                    )}
                  >
                    Start studying
                    <ArrowRight />
                  </Link>
                </Magnetic>
                <Link
                  href="#features"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "lg" }),
                    "text-white/75 hover:bg-white/10 hover:text-white"
                  )}
                >
                  See features
                </Link>
              </div>

              <p className="mt-6 text-mono text-white/65">
                No credit card. No setup wizard. Just a timer.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
