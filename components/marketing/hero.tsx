import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import { HeroAura } from "@/components/marketing/hero-aura";
import { LiveRoomPreview } from "@/components/marketing/live-room-preview";
import { PreviewStage } from "@/components/marketing/preview-stage";
import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TRUST = ["Free to use", "Google sign-in", "Works on mobile"];

/**
 * Hero sits on its own dark ramp (near-black → blue-green → page background),
 * independent of the theme, so the copy is always light. The CTA overrides the
 * CTA tokens locally because a deep-green button would sink into the dark top.
 */
export function Hero() {
  return (
    <section id="hero" className="relative isolate overflow-hidden border-b border-line">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,#070b11_0%,#0a1420_30%,#0d2b33_54%,var(--bg)_82%,var(--bg)_100%)]"
      />
      <HeroAura />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[64%] bg-[radial-gradient(65%_58%_at_50%_28%,rgba(4,9,14,0.72),transparent_72%)]"
      />

      <div className="relative mx-auto flex w-full max-w-content flex-col items-center px-6 pb-16 pt-32 text-center md:pb-24 md:pt-40">
        <Reveal>
          <p className="inline-flex items-center gap-2 rounded-pill border border-white/15 bg-white/10 px-3 py-1 text-label text-white/75 backdrop-blur-sm">
            <span className="relative inline-flex size-2">
              <span className="absolute inline-flex size-full rounded-full bg-[#34d399] opacity-70 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2 rounded-full bg-[#34d399]" />
            </span>
            Built for focused study sessions
          </p>
        </Reveal>

        <Reveal delay={0.05}>
          <h1 className="mt-6 max-w-4xl text-display-2 font-semibold text-balance text-hero-ink md:text-display-1">
            Study together.
            <br />
            <span className="bg-[linear-gradient(100deg,#34d399_0%,#34d399_52%,#fbbf24_100%)] bg-clip-text text-transparent">
              Stay focused.
            </span>
          </h1>
        </Reveal>

        <Reveal delay={0.1}>
          <p className="mt-6 max-w-2xl text-body text-hero-ink-2">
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
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-label text-white/55">
            {TRUST.map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <Check className="size-3.5 text-[#34d399]" />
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
