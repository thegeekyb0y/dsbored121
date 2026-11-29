import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import { LiveRoomPreview } from "@/components/marketing/live-room-preview";
import { PreviewStage } from "@/components/marketing/preview-stage";
import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TRUST = ["Free to use", "Google sign-in", "Works on mobile"];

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
        <Reveal>
          <p className="inline-flex items-center gap-2 rounded-pill border border-[color:var(--hero-chip-border)] bg-[color:var(--hero-chip-bg)] px-3 py-1 text-label text-[color:var(--hero-chip-ink)]">
            <span className="relative inline-flex size-2">
              <span className="absolute inline-flex size-full rounded-full bg-[color:var(--hero-nav-accent)] opacity-70 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2 rounded-full bg-[color:var(--hero-nav-accent)]" />
            </span>
            Built for focused study sessions
          </p>
        </Reveal>

        <Reveal delay={0.05}>
          <h1 className="mt-6 max-w-4xl text-display-2 font-semibold text-balance text-[color:var(--hero-title-ink)] md:text-display-1">
            Study together.
            <br />
            <span className="text-[color:var(--hero-title-accent)]">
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
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
        >
          <Magnetic>
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ variant: "glow", size: "lg" }),
                "[--cta-from:#34d399] [--cta-to:#10b981] [--cta-ink:#04241a]"
              )}
            >
              Start studying
              <ArrowRight />
            </Link>
          </Magnetic>
          <Link
            href="/rooms/new"
            className={buttonVariants({ variant: "glass", size: "lg" })}
          >
            Create a room
          </Link>
        </Reveal>

        <Reveal delay={0.2}>
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-label text-[color:var(--hero-muted-ink)]">
            {TRUST.map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <Check className="size-3.5 text-[color:var(--hero-nav-accent)]" />
                {item}
              </li>
            ))}
          </ul>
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
