"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Bell,
  Check,
  Clock3,
  Flame,
  Pause,
  Play,
} from "lucide-react";
import { ArrowRight } from "kubai-icons-react/line";

import { cn } from "@/lib/utils";

const NOTIFICATIONS = [
  { id: "tabs", label: "7 tabs open", x: "left-[3%] top-[4%]", rotate: "-rotate-2" },
  { id: "unread", label: "12 unread", x: "right-[4%] top-[2%]", rotate: "rotate-1" },
  { id: "timers", label: "4 timers running", x: "left-[5%] bottom-[6%]", rotate: "-rotate-1" },
];

const TASKS = [
  { id: 1, label: "Finish problem set 4", done: true },
  { id: 2, label: "Review integration rules", done: false },
  { id: 3, label: "Read chapter 7 notes", done: false },
];

function ChaosScene() {
  return (
    <svg
      viewBox="0 0 360 210"
      className="h-auto w-full"
      role="img"
      aria-label="A tired person hunched at a desk between two monitors"
    >
      <g
        fill="none"
        stroke="#a33a52"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M34 172h292" opacity=".4" />
        <path d="M58 172v26M300 172v26" opacity=".25" />
        <circle cx="150" cy="88" r="17" />
        <path d="M150 105c-1 20-3 34-4 50" />
        <path d="M147 120l-26 24" />
        <path d="M152 120l30 22" />
        <path d="M146 155l-24 17" />
        <path d="M146 155l26 17" />
        <path d="M142 86l5 4M158 86l-5 4" />
        <path d="M142 99q8-5 16 0" />
        <path d="M130 74q-4 6 0 9 4-3 0-9" />
        <rect x="196" y="86" width="98" height="62" rx="7" />
        <path d="M212 103h64M212 116h50M212 129h58" opacity=".5" />
        <rect x="64" y="74" width="76" height="50" rx="6" transform="rotate(-7 102 99)" />
        <circle cx="298" cy="46" r="15" />
        <path d="M298 46v-9M298 46l7 5" />
        <path d="M54 144l28-6 4 15-28 6z" opacity=".6" />
        <path d="M92 152l22 4-3 14-22-4z" opacity=".6" />
        <path d="M246 148q10 12-4 16t-6 14" opacity=".5" />
      </g>
      <circle cx="268" cy="100" r="7" fill="#e11d48" />
      <path d="M268 97v4" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function CalmScene() {
  return (
    <svg
      viewBox="0 0 360 210"
      className="h-auto w-full"
      role="img"
      aria-label="A relaxed person sitting upright at one monitor with a checklist"
    >
      <g
        fill="none"
        stroke="#0b5cb0"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M34 172h292" opacity=".4" />
        <path d="M58 172v26M300 172v26" opacity=".25" />
        <circle cx="150" cy="88" r="17" />
        <path d="M150 105v50" />
        <path d="M150 120l-28 22" />
        <path d="M150 120l30 22" />
        <path d="M150 155l-24 17" />
        <path d="M150 155l24 17" />
        <path d="M142 87q4-4 8 0M154 87q4-4 8 0" />
        <path d="M143 98q7 6 14 0" />
        <rect x="198" y="82" width="104" height="66" rx="8" />
        <rect x="56" y="84" width="70" height="58" rx="7" />
        <path d="M66 99l4 4 8-8" stroke="#0b8f5a" />
        <path d="M66 115l4 4 8-8" stroke="#0b8f5a" />
        <path d="M84 101h30M84 117h24" opacity=".45" />
        <path d="M272 152h20v12a6 6 0 0 1-6 6h-8a6 6 0 0 1-6-6z" />
        <path d="M292 156h6a4 4 0 0 1 0 8h-6" />
        <path d="M60 152h18l-2 18H62z" />
        <path d="M69 152c0-10-6-14-10-16M69 152c0-9 5-13 10-15" />
      </g>
      <text
        x="250"
        y="114"
        textAnchor="middle"
        fontFamily="ui-monospace, monospace"
        fontSize="18"
        fontWeight="600"
        fill="#0b5cb0"
      >
        42:10
      </text>
      <path
        d="M250 128h28"
        stroke="#0b5cb0"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".35"
      />
    </svg>
  );
}

export function BeforeAfter() {
  const reduce = useReducedMotion();
  const [tidied, setTidied] = useState<string[]>([]);
  const [tasks, setTasks] = useState(TASKS);
  const [running, setRunning] = useState(true);

  const remaining = NOTIFICATIONS.filter((item) => !tidied.includes(item.id));
  const cleared = NOTIFICATIONS.filter((item) => tidied.includes(item.id));
  const allClear = remaining.length === 0;

  return (
    <section className="border-b border-white/20">
      <div className="mx-auto w-full max-w-content px-6 py-20 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-mono uppercase tracking-[0.14em] text-[#c9e6ff]">
            The difference
          </p>
          <h2 className="mt-3 text-balance text-display-2 font-semibold text-white">
            From scattered to one session
          </h2>
          <p className="mt-4 text-body text-white/70">
            Tap a notification on the left and it turns into part of the plan on
            the right. One desk, one screen, one timer.
          </p>
        </div>

        <div className="relative mt-12 overflow-hidden rounded-[2rem] border border-white/50 bg-white">
          <div className="grid lg:grid-cols-2">
            {/* Scattered */}
            <div className="relative flex flex-col bg-[#fff5f7] p-6 md:p-8">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-mono uppercase tracking-[0.14em] text-[#b4324f]">
                    Scattered
                  </p>
                  <h3 className="mt-2 text-title font-semibold text-[#3d0f1b]">
                    The 2:47 am shuffle
                  </h3>
                  <p className="mt-1.5 max-w-sm text-label text-[#82505c]">
                    Two screens, six tabs, four timers, and no idea which one is
                    actually running.
                  </p>
                </div>
                <span className="mt-1.5 size-2.5 rounded-full bg-[#e11d48]" />
              </div>

              <div className="relative my-auto py-6">
                <ChaosScene />

                <AnimatePresence>
                  {remaining.map((item) => (
                    <motion.button
                      key={item.id}
                      type="button"
                      onClick={() => setTidied((current) => [...current, item.id])}
                      initial={reduce ? false : { opacity: 0, y: 6 }}
                      animate={reduce ? undefined : { opacity: 1, y: 0 }}
                      exit={
                        reduce ? undefined : { opacity: 0, scale: 0.9, y: -8 }
                      }
                      transition={{ type: "spring", duration: 0.3, bounce: 0.2 }}
                      aria-label={`Tidy ${item.label}`}
                      className={cn(
                        "absolute z-10 inline-flex items-center gap-1.5 rounded-lg border border-[#f3c2ce] bg-white px-2.5 py-1.5 text-mono text-[#a32a46] transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:shadow-focus",
                        item.x,
                        item.rotate
                      )}
                    >
                      <span className="size-1.5 rounded-full bg-[#e11d48]" />
                      {item.label}
                    </motion.button>
                  ))}
                </AnimatePresence>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-mono text-[#a06b78]">
                  {allClear ? (
                    <>
                      <Check className="size-3.5 text-[#0b8f5a]" />
                      Nothing left open
                    </>
                  ) : (
                    <>
                      <ArrowRight className="size-3.5" />
                      Tap a notification to tidy it
                    </>
                  )}
                </span>
                {tidied.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setTidied([])}
                    className="text-mono text-[#a06b78] underline-offset-4 transition-colors hover:text-[#3d0f1b] hover:underline focus-visible:outline-none focus-visible:shadow-focus"
                  >
                    Reset
                  </button>
                ) : null}
              </div>
            </div>

            {/* Planned */}
            <div className="relative flex flex-col bg-[#f2f8ff] p-6 md:p-8 lg:border-l lg:border-[#dbe8f6]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-mono uppercase tracking-[0.14em] text-[#0b6bd0]">
                    Planned
                  </p>
                  <h3 className="mt-2 text-title font-semibold text-[#0a2540]">
                    One session, one timer
                  </h3>
                  <p className="mt-1.5 max-w-sm text-label text-[#5b7a99]">
                    One screen, one task at a time, and a timer that is already
                    running.
                  </p>
                </div>
                <span className="mt-1.5 size-2.5 rounded-full bg-[#0b6bd0]" />
              </div>

              <div className="my-auto py-6">
                <CalmScene />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRunning((value) => !value)}
                  aria-pressed={running}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0b6bd0] px-3 py-1.5 text-label font-medium text-white transition-colors duration-200 hover:bg-[#0a5cb4] focus-visible:outline-none focus-visible:shadow-focus"
                >
                  {running ? (
                    <Pause className="size-3.5 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="size-3.5 fill-current" aria-hidden="true" />
                  )}
                  {running ? "Pause" : "Resume"}
                </button>
                <span className="inline-flex items-center gap-1.5 text-mono text-[#5b7a99]">
                  <Clock3 className="size-3.5" aria-hidden="true" /> 2h tracked
                  today
                </span>
              </div>

              <ul className="mt-4 flex flex-col gap-2">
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
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:shadow-focus",
                        task.done
                          ? "border-[#cdedd9] bg-[#eafaf1]"
                          : "border-[#dbe8f6] bg-white hover:bg-[#f7fbff]"
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-200",
                          task.done
                            ? "border-transparent bg-[#0b8f5a] text-white"
                            : "border-[#b8cbdd] bg-white text-transparent"
                        )}
                      >
                        <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
                      </span>
                      <span
                        className={cn(
                          "truncate text-label",
                          task.done
                            ? "text-[#2f7a52] line-through"
                            : "text-[#0a2540]"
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
                    className="overflow-hidden"
                  >
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {cleared.map((item) => (
                        <motion.span
                          key={item.id}
                          layout
                          initial={reduce ? false : { opacity: 0, scale: 0.95 }}
                          animate={reduce ? undefined : { opacity: 1, scale: 1 }}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#bfe8cf] bg-[#eafaf1] px-2.5 py-1 text-mono text-[#2f7a52]"
                        >
                          <Check className="size-3" aria-hidden="true" />
                          {item.label}
                        </motion.span>
                      ))}
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>

              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dbe8f6] bg-white px-2.5 py-1 text-mono text-[#5b7a99]">
                  <Flame className="size-3.5 text-[#e08a00]" aria-hidden="true" />
                  7 day streak
                </span>
                <span className="inline-flex items-center gap-1.5 text-mono text-[#5b7a99]">
                  <Bell className="size-3.5" aria-hidden="true" />
                  {remaining.length === 0 ? "All clear" : "No pings"}
                </span>
              </div>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:flex"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-white text-[#0a2540] ring-1 ring-[#dbe8f6]">
              <ArrowRight className="size-4" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
