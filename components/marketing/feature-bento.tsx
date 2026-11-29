"use client";

import { Reveal } from "@/components/motion/reveal";
import { RoomsCard } from "@/components/marketing/bento/rooms-card";
import { StatsCard } from "@/components/marketing/bento/stats-card";
import { TasksCard } from "@/components/marketing/bento/tasks-card";
import { TimerCard } from "@/components/marketing/bento/timer-card";

/**
 * The four product surfaces sit in one blue slab: 2:1 on the first row, 1:2 on
 * the second, white cards, generous padding and gaps so the panel breathes.
 */
export function FeatureBento() {
  return (
    <section
      id="features"
      className="relative scroll-mt-24 overflow-hidden border-b border-line"
    >
      <div className="relative mx-auto w-full max-w-content px-6 py-20 md:py-24">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-mono uppercase tracking-[0.14em] text-text-3">
              Features
            </p>
            <h2 className="mt-3 text-balance text-display-2 font-semibold text-text">
              Four surfaces, one{" "}
              <span className="bg-[linear-gradient(100deg,var(--ocean-500),var(--ocean-400))] bg-clip-text text-transparent">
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
          <div
            className="relative rounded-[2rem] p-4 sm:p-5 md:p-7 lg:p-8"
            style={{ backgroundImage: "var(--bento-panel)" }}
          >
            <div className="relative grid gap-3 md:gap-5 lg:grid-cols-3">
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
