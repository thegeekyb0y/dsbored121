import { BarChart3, Timer, Users } from "lucide-react";

import { HoverLift } from "@/components/motion/hover-lift";
import { Reveal } from "@/components/motion/reveal";
import { Stagger, StaggerItem } from "@/components/motion/stagger";

const STEPS = [
  {
    icon: Users,
    tint: "var(--accent-vivid)",
    title: "Open a room",
    body: "Share a six-character code. Members see each other the moment they join.",
    meta: "ISO123",
  },
  {
    icon: Timer,
    tint: "var(--accent-vivid-3)",
    title: "Start the timer",
    body: "Pick a subject and a mode. Pauses and resumes are recorded, not estimated.",
    meta: "19:28",
  },
  {
    icon: BarChart3,
    tint: "var(--accent-vivid-2)",
    title: "Read the week",
    body: "Streaks, totals and subject splits are ready when the session ends.",
    meta: "+18%",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 border-b border-line">
      <div className="mx-auto w-full max-w-content px-6 py-20 md:py-24">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-mono uppercase tracking-[0.14em] text-text-3">
              How it works
            </p>
            <h2 className="mt-3 text-balance text-display-2 font-semibold text-text">
              Three steps, then silence
            </h2>
            <p className="mt-4 text-body text-text-2">
              Kraked is designed to disappear during a session. The interface
              only asks for two things: what you are studying, and when you
              started.
            </p>
          </div>
        </Reveal>

        <Stagger className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((step, index) => {
            const Icon = step.icon;

            return (
              <StaggerItem key={step.title} className="h-full">
                <HoverLift className="group relative flex h-full flex-col gap-4 overflow-hidden rounded-panel border border-line bg-surface p-6">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full opacity-0 blur-2xl transition-opacity duration-[var(--duration-ui)] group-hover:opacity-40"
                    style={{ backgroundColor: step.tint }}
                  />

                  <div className="flex items-center justify-between">
                    <span
                      className="inline-flex size-10 items-center justify-center rounded-card"
                      style={{
                        backgroundColor: `color-mix(in oklab, ${step.tint} 14%, transparent)`,
                        color: step.tint,
                      }}
                    >
                      <Icon className="size-5" />
                    </span>
                    <span className="font-mono text-mono text-text-3">
                      0{index + 1}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-title font-semibold text-text">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-body text-text-2">{step.body}</p>
                  </div>

                  <div className="mt-auto inline-flex w-fit items-center gap-2 rounded-pill border border-line bg-surface-2 px-2.5 py-1 font-mono text-mono text-text-3">
                    {step.meta}
                  </div>
                </HoverLift>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
