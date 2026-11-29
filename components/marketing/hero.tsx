import Link from "next/link";
import { ArrowRight } from "kubai-icons-react/line";

import { LiveRoomPreview } from "@/components/marketing/live-room-preview";
import { PreviewStage } from "@/components/marketing/preview-stage";
import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Hero sits on the Ocean Azure ramp. In light mode the ramp is dark at the top
 * (light copy); in dark mode it is reversed, so the copy and nav flip to ink.
 * Both variants are CSS variables on `.dark`, so nothing flashes.
 */
export function Hero() {
  return (
    <section id="hero" className="relative isolate overflow-hidden border-b border-line">
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ backgroundImage: "var(--hero-ramp)" }}
      />

      <div className="relative mx-auto flex w-full max-w-content flex-col items-center px-6 pb-16 pt-32 text-center md:pb-24 md:pt-40">
        <Reveal delay={0.05}>
          <h1 className="max-w-4xl text-display-2 font-semibold text-balance text-[color:var(--hero-title-ink)] md:text-display-1">
            Study together.
            <br />
            <span className="text-[color:var(--hero-title-ink)]">
              Stay focused.
            </span>
          </h1>
        </Reveal>

        <Reveal delay={0.1}>
          <p className="mt-6 max-w-2xl text-body text-[color:var(--hero-body-ink)]">
            Track your focus time, join live study rooms, and see exactly where
            your hours go. Kraked keeps the timer honest and the room quiet.
          </p>
        </Reveal>

        <Reveal
          delay={0.15}
          className="mt-9 flex w-full max-w-sm flex-col items-stretch gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:justify-center"
        >
          <Magnetic className="w-full sm:w-auto">
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ variant: "glow", size: "lg" }),
                "w-full justify-center font-semibold [--cta-from:#ffffff] [--cta-to:#eef7ff] [--cta-ink:#04101c] sm:w-auto"
              )}
            >
              Start studying
              <ArrowRight />
            </Link>
          </Magnetic>
          <Link
            href="/rooms/new"
            className={cn(
              buttonVariants({ variant: "glass", size: "lg" }),
              "w-full justify-center font-semibold sm:w-auto"
            )}
          >
            Create a room
          </Link>
        </Reveal>

        <div className="mt-14 w-full md:mt-20">
          <PreviewStage>
            <LiveRoomPreview />
          </PreviewStage>
        </div>
      </div>
    </section>
  );
}
