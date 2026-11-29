"use client";

import { Reveal } from "@/components/motion/reveal";
import { RoomsCard } from "@/components/marketing/bento/rooms-card";
import { StatsCard } from "@/components/marketing/bento/stats-card";
import { TasksCard } from "@/components/marketing/bento/tasks-card";
import { TimerCard } from "@/components/marketing/bento/timer-card";

/**
 * The four product surfaces live in a single navy slab: 2:1 on the first row,
 * 1:2 on the second. Cards are slate until hover, then take their accent.
 */
export function FeatureBento() {
  return (
    <section
      id="features"
      className="relative scroll-mt-24 overflow-hidden border-b border-line"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80"
        style={{
          background:
            "radial-gradient(60% 100% at 50% 0%, color-mix(in oklab, var(--accent-vivid-3) 9%, transparent), transparent 72%)",
        }}
      />

      <div className="relative mx-auto w-full max-w-content px-6 py-20 md:py-24">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-mono uppercase tracking-[0.14em] text-text-3">
              Features
            </p>
            <h2 className="mt-3 text-balance text-display-2 font-semibold text-text">
              Four surfaces, one{" "}
              <span className="bg-[linear-gradient(100deg,var(--accent-vivid),var(--accent-vivid-2))] bg-clip-text text-transparent">
                study loop
              </span>
            </h2>
            <p className="mt-4 text-body text-text-2">
              Open a room, start the timer, tick off the plan, read the week.
              Each surface feeds the next, so nothing has to be logged twice.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.05} className="mt-10 md:mt-12">
          <div className="relative rounded-[2rem] border border-white/10 bg-bento p-2.5 shadow-[0_50px_120px_-60px_rgba(6,15,26,0.85)] sm:p-3 md:p-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-40 rounded-t-[2rem] bg-[linear-gradient(180deg,rgba(255,255,255,0.07),transparent)]"
            />
            <div className="relative grid gap-2.5 sm:gap-3 lg:grid-cols-3">
              <RoomsCard className="lg:col-span-2" />
              <TimerCard />
              <TasksCard />
              <StatsCard className="lg:col-span-2" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
