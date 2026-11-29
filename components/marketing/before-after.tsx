"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Bell,
  Check,
  Clock3,
  Coffee,
  Flame,
  HelpCircle,
  Pause,
  Play,
  Timer,
  TriangleAlert,
} from "lucide-react";

import { cn } from "@/lib/utils";

type ChaosItem = {
  id: string;
  label: string;
  icon: typeof Bell;
  tone: "rose" | "amber" | "slate";
  rotate: string;
};

const CHAOS: ChaosItem[] = [
  { id: "tabs", label: "7 tabs open", icon: Bell, tone: "rose", rotate: "-rotate-2" },
  { id: "timers", label: "4 timers running", icon: Timer, tone: "amber", rotate: "rotate-1" },
  { id: "unread", label: "12 unread", icon: Bell, tone: "rose", rotate: "rotate-2" },
  { id: "late", label: "Started 40 min late", icon: Clock3, tone: "amber", rotate: "-rotate-1" },
  { id: "night", label: "2:47 am", icon: Coffee, tone: "slate", rotate: "rotate-1" },
  { id: "lost", label: "Where was I?", icon: HelpCircle, tone: "slate", rotate: "-rotate-2" },
];

const TASKS = [
  { id: 1, label: "Finish problem set 4", done: true },
  { id: 2, label: "Review integration rules", done: false },
  { id: 3, label: "Read chapter 7 notes", done: false },
];

const CHIP_TONES: Record<ChaosItem["tone"], string> = {
  rose: "border-[#f43f5e]/30 bg-[#f43f5e]/10 text-[#fecdd3]",
  amber: "border-[#f59e0b]/30 bg-[#f59e0b]/10 text-[#fde68a]",
  slate: "border-white/10 bg-white/[0.06] text-white/65",
};

export function BeforeAfter() {
  const reduce = useReducedMotion();
  const [tidied, setTidied] = useState<string[]>([]);
  const [tasks, setTasks] = useState(TASKS);
  const [running, setRunning] = useState(true);

  const remaining = CHAOS.filter((item) => !tidied.includes(item.id));
  const cleared = CHAOS.filter((item) => tidied.includes(item.id));

  const tidy = (id: string) => {
    setTidied((current) => (current.includes(id) ? current : [...current, id]));
  };

  const reset = () => setTidied([]);

  return (
    <section className="border-b border-white/10 bg-black">
      <div className="mx-auto w-full max-w-content px-6 py-20 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-mono uppercase tracking-[0.14em] text-[#9fd3ff]">
            The difference
          </p>
          <h2 className="mt-3 text-balance text-display-2 font-semibold text-white">
            From scattered to one session
          </h2>
          <p className="mt-4 text-body text-white/60">
            Tap anything on the left and watch it turn into part of the plan on
            the right. Nothing to configure, nothing to carry over.
          </p>
        </div>

        <div className="relative mt-12 grid overflow-hidden rounded-[2rem] border border-white/10 lg:grid-cols-2">
          {/* Scattered */}
          <div className="relative flex flex-col overflow-hidden bg-[#130a10] p-6 md:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-20 -top-24 size-[26rem]"
              style={{
                background:
                  "radial-gradient(circle, rgba(244,63,94,0.22), transparent 65%)",
              }}
            />

            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="text-mono uppercase tracking-[0.14em] text-[#fda4af]">
                  Scattered
                </p>
                <h3 className="mt-2 text-title font-semibold text-white">
                  The 2:47 am shuffle
                </h3>
              </div>
              <span className="mt-1.5 size-2.5 rounded-full bg-[#f43f5e]" />
            </div>
            <p className="relative mt-2 max-w-sm text-label text-white/50">
              Nothing finished, everything open, and no idea which tab the
              session was in.
            </p>

            <div className="relative my-auto flex flex-wrap gap-3 py-6">
              <AnimatePresence mode="popLayout" initial={false}>
                {remaining.map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      layout
                      onClick={() => tidy(item.id)}
                      initial={reduce ? false : { opacity: 0, y: 8 }}
                      animate={reduce ? undefined : { opacity: 1, y: 0 }}
                      exit={
                        reduce
                          ? undefined
                          : { opacity: 0, scale: 0.9, y: -10 }
                      }
                      transition={{ type: "spring", duration: 0.32, bounce: 0.2 }}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-label transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:shadow-focus",
                        CHIP_TONES[item.tone],
                        item.rotate
                      )}
                      aria-label={`Tidy ${item.label}`}
                    >
                      <Icon className="size-3.5" aria-hidden="true" />
                      {item.label}
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </div>

            <div className="relative mt-auto flex items-center gap-2 text-mono text-white/55">
              {remaining.length > 0 ? (
                <>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                  Tap a card to tidy it
                </>
              ) : (
                <>
                  <Check className="size-3.5 text-[#34d399]" aria-hidden="true" />
                  Everything is in the plan
                </>
              )}
            </div>
          </div>

          <div className="relative h-px bg-white/10 lg:hidden" />

          {/* Planned */}
          <div className="relative overflow-hidden bg-[#06101f] p-6 md:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 size-[28rem]"
              style={{
                background:
                  "radial-gradient(circle, rgba(46,155,255,0.24), transparent 65%)",
              }}
            />

            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="text-mono uppercase tracking-[0.14em] text-[#9fd3ff]">
                  Planned
                </p>
                <h3 className="mt-2 text-title font-semibold text-white">
                  One session, one timer
                </h3>
              </div>
              <span className="mt-1.5 size-2.5 rounded-full bg-[#2e9bff]" />
            </div>

            <div className="relative mt-5 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2e9bff]/15 px-2.5 py-1 text-mono text-[#9fd3ff]">
                  <span className="size-1.5 rounded-full bg-[#2e9bff]" />
                  Physics · focus
                </span>
                <span className="font-mono text-mono text-white/55">
                  2h tracked
                </span>
              </div>

              <div className="mt-3 flex items-end justify-between gap-3">
                <p className="font-mono text-4xl font-semibold tracking-tight text-white tabular-nums">
                  42:10
                </p>
                <button
                  type="button"
                  onClick={() => setRunning((value) => !value)}
                  aria-pressed={running}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#34d399] px-3 py-1.5 text-label font-medium text-[#04241a] transition-colors duration-200 hover:bg-[#6ee7b7] focus-visible:outline-none focus-visible:shadow-focus"
                >
                  {running ? (
                    <Pause className="size-3.5 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="size-3.5 fill-current" aria-hidden="true" />
                  )}
                  {running ? "Pause" : "Resume"}
                </button>
              </div>
            </div>

            <ul className="relative mt-4 flex flex-col gap-2">
              {tasks.map((task) => (
                <li key={task.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={task.done}
                    onClick={() =>
                      setTasks((current) =>
                        current.map((entry) =>
                          entry.id === task.id
                            ? { ...entry, done: !entry.done }
                            : entry
                        )
                      )
                    }
                    className="flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-left transition-colors duration-200 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:shadow-focus"
                  >
                    <span
                      className={cn(
                        "inline-flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-200",
                        task.done
                          ? "border-transparent bg-[#34d399] text-[#04241a]"
                          : "border-white/25 text-transparent"
                      )}
                    >
                      <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
                    </span>
                    <span
                      className={cn(
                        "truncate text-label",
                        task.done
                          ? "text-white/50 line-through"
                          : "text-white/80"
                      )}
                    >
                      {task.label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <AnimatePresence initial={false}>
              {cleared.length > 0 ? (
                <motion.div
                  initial={reduce ? false : { opacity: 0, height: 0 }}
                  animate={reduce ? undefined : { opacity: 1, height: "auto" }}
                  exit={reduce ? undefined : { opacity: 0, height: 0 }}
                  className="relative overflow-hidden"
                >
                  <div className="mt-4">
                    <p className="text-mono uppercase tracking-[0.14em] text-white/50">
                      Cleared
                    </p>
                    <ul className="mt-2 flex flex-col gap-1.5">
                      {cleared.map((item) => (
                        <motion.li
                          key={item.id}
                          layout
                          initial={reduce ? false : { opacity: 0, x: 10 }}
                          animate={reduce ? undefined : { opacity: 1, x: 0 }}
                          className="flex items-center gap-2 rounded-lg border border-[#34d399]/25 bg-[#34d399]/10 px-3 py-1.5 text-mono text-[#a7f3d0]"
                        >
                          <Check className="size-3" aria-hidden="true" />
                          {item.label}
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            <div className="relative mt-5 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-mono text-white/55">
                <Flame className="size-3.5 text-[#fbbf24]" aria-hidden="true" />
                7 day streak
              </span>
              {tidied.length > 0 ? (
                <button
                  type="button"
                  onClick={reset}
                  className="text-mono text-white/55 underline-offset-4 transition-colors hover:text-white/70 hover:underline focus-visible:outline-none focus-visible:shadow-focus"
                >
                  Reset
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-mono text-white/50">
                  <TriangleAlert className="size-3.5" aria-hidden="true" />
                  Start here
                </span>
              )}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:flex"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-white text-black">
              <ArrowRight className="size-4" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
