import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { LiveRoomPreview } from "@/components/marketing/live-room-preview";
import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 mx-auto h-80 w-[42rem] max-w-full rounded-full bg-accent-brand/25 blur-[120px]"
      />
      <div className="relative mx-auto flex w-full max-w-content flex-col items-center px-6 pb-20 pt-16 text-center md:pb-28 md:pt-24">
        <Reveal>
          <p className="inline-flex items-center gap-2 rounded-pill border border-line bg-surface-2 px-3 py-1 text-label text-text-2">
            <span className="inline-flex size-2 rounded-full bg-success" />
            Built for focused study sessions
          </p>
        </Reveal>

        <Reveal delay={0.05}>
          <h1 className="mt-6 max-w-4xl text-display-2 font-semibold text-balance text-text md:text-display-1">
            Study together.
            <br />
            <span className="text-text-2">Stay focused.</span>
          </h1>
        </Reveal>

        <Reveal delay={0.1}>
          <p className="mt-6 max-w-2xl text-body text-text-2">
            Track your focus time, join live study rooms, and see exactly where
            your hours go. Kraked keeps the timer honest and the room quiet.
          </p>
        </Reveal>

        <Reveal delay={0.15} className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link href="/dashboard" className={buttonVariants({ size: "lg" })}>
            Start studying
            <ArrowRight />
          </Link>
          <Link
            href="/rooms/new"
            className={buttonVariants({ variant: "secondary", size: "lg" })}
          >
            Create a room
          </Link>
        </Reveal>

        <div className="mt-14 w-full md:mt-20">
          <LiveRoomPreview />
        </div>
      </div>
    </section>
  );
}
