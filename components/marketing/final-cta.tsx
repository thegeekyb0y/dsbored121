import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section className="border-b border-line">
      <div className="mx-auto w-full max-w-content px-6 py-20 text-center md:py-28">
        <Reveal>
          <h2 className="mx-auto max-w-2xl text-display-2 font-semibold text-balance text-text">
            Your next session starts with one click
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-body text-text-2">
            Sign in with Google, open a room, and let the timer do the rest.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/dashboard" className={buttonVariants({ size: "lg" })}>
              Start studying
              <ArrowRight />
            </Link>
            <Link
              href="#features"
              className={buttonVariants({ variant: "ghost", size: "lg" })}
            >
              See features
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
