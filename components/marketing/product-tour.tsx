"use client";

import { useState } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { BarChart3, Clock, Users } from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const PANELS = [
  {
    value: "rooms",
    label: "Rooms",
    icon: Users,
    title: "Study together, quietly",
    body: "Members appear as they join, with a live timer and today's total. No chat noise, no avatars jumping around.",
  },
  {
    value: "timer",
    label: "Timer",
    icon: Clock,
    title: "One timer, two modes",
    body: "Focus for open-ended sessions, Pomodoro for sprints. Pauses are recorded, not estimated.",
  },
  {
    value: "stats",
    label: "Stats",
    icon: BarChart3,
    title: "The week, at a glance",
    body: "Daily bars, subject split and a 30-day heatmap — all derived from the same sessions.",
  },
] as const;

export function ProductTour() {
  const [value, setValue] = useState<string>("rooms");

  return (
    <section id="tour" className="scroll-mt-24 border-b border-line">
      <div className="mx-auto w-full max-w-content px-6 py-20 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-mono uppercase tracking-[0.14em] text-text-3">
            Product tour
          </p>
          <h2 className="mt-3 text-display-2 font-semibold text-balance text-text">
            Three surfaces, one session
          </h2>
          <p className="mt-4 text-body text-text-2">
            Switch between the room, the timer and the week without losing the
            thread.
          </p>
        </div>

        <Tabs
          value={value}
          onValueChange={setValue}
          className="mx-auto mt-10 max-w-3xl"
        >
          <div className="flex justify-center">
            <TabsList>
              {PANELS.map(({ value: v, label, icon: Icon }) => (
                <TabsTrigger key={v} value={v} className="gap-2">
                  <Icon className="size-4" />
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {PANELS.map(({ value: v, title, body }) => (
            <TabsContent key={v} value={v}>
              <div className="rounded-hero border border-line bg-surface p-6 shadow-card">
                <MiniPanel value={v} />
                <div className="mt-6 flex flex-col gap-1">
                  <h3 className="text-title font-semibold text-text">{title}</h3>
                  <p className="text-body text-text-2">{body}</p>
                </div>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
}

function MiniPanel({ value }: { value: string }) {
  if (value === "timer") {
    return (
      <div className="flex flex-col items-center gap-4 rounded-panel border border-line bg-surface-2 px-6 py-10">
        <p className="text-mono uppercase tracking-[0.14em] text-text-3">
          Focus mode · Math
        </p>
        <p className="font-mono text-6xl font-semibold tabular-nums text-text">
          19:28
        </p>
        <div className="flex gap-2">
          <span className="rounded-pill bg-warning px-3 py-1 text-label text-white dark:text-black">
            Pause
          </span>
          <span className="rounded-pill bg-surface-3 px-3 py-1 text-label text-text-2">
            Reset
          </span>
        </div>
      </div>
    );
  }

  if (value === "stats") {
    const bars = [22, 48, 31, 64, 40, 18, 27];
    return (
      <div className="flex items-end justify-between gap-2 rounded-panel border border-line bg-surface-2 px-6 py-8">
        {bars.map((height, index) => (
          <span
            key={index}
            className="w-full rounded-t-[4px] bg-accent-brand"
            style={{ height: `${height * 1.4}px` }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 rounded-panel border border-line bg-surface-2 p-4">
      {[
        ["Physics focus", "ISO123", "3 studying"],
        ["Calculus grind", "MTH204", "2 studying"],
      ].map(([name, code, meta]) => (
        <div
          key={code}
          className="flex items-center justify-between rounded-card border border-line bg-surface px-4 py-3"
        >
          <div>
            <p className="text-label font-medium text-text">{name}</p>
            <p className="font-mono text-mono text-text-3">{code}</p>
          </div>
          <span className="rounded-pill bg-success/15 px-2.5 py-0.5 text-mono text-success">
            {meta}
          </span>
        </div>
      ))}
    </div>
  );
}
