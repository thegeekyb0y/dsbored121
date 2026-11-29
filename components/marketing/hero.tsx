import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import { HeroAura } from "@/components/marketing/hero-aura";
import { LiveRoomPreview } from "@/components/marketing/live-room-preview";
import { PreviewStage } from "@/components/marketing/preview-stage";
import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";

const TRUST = ["Free to use", "Google sign-in", "Works on mobile"];

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <HeroAura />

      <div className="relative mx-auto flex w-full max-w-content flex-col items-center px-6 pb-20 pt-16 text-center md:pb-28 md:pt-24">
        <Reveal>
          <p className="inline-flex items-center gap-2 rounded-pill border border-line bg-surface-2 px-3 py-1 text-label text-text-2 shadow-card">
            <span className="relative inline-flex size-2">
              <span className="absolute inline-flex size-full rounded-full bg-accent-vivid opacity-70 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2 rounded-full bg-accent-vivid" />
            </span>
            Built for focused study sessions
          </p>
        </Reveal>

        <Reveal delay={0.05}>
          <h1 className="mt-6 max-w-4xl text-display-2 font-semibold text-balance text-text md:text-display-1">
            Study together.
            <br />
            <span className="bg-[linear-gradient(100deg,var(--accent-vivid)_0%,var(--accent-vivid)_52%,var(--accent-vivid-2)_100%)] bg-clip-text text-transparent">
              Stay focused.
            </span>
          </h1>
        </Reveal>

        <Reveal delay={0.1}>
          <p className="mt-6 max-w-2xl text-body text-text-2">
            Track your focus time, join live study rooms, and see exactly where
            your hours go. Kraked keeps the timer honest and the room quiet.
          </p>
        </Reveal>

        <Reveal
          delay={0.15}
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
        >
          <Magnetic>
            <Link href="/dashboard" className={buttonVariants({ variant: "glow", size: "lg" })}>
              Start studying
              <ArrowRight />
            </Link>
          </Magnetic>
          <Link
            href="/rooms/new"
            className={buttonVariants({ variant: "secondary", size: "lg" })}
          >
            Create a room
          </Link>
        </Reveal>

        <Reveal delay={0.2}>
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-label text-text-3">
            {TRUST.map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <Check className="size-3.5 text-accent-vivid" />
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
