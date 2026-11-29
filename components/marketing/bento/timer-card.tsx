"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Pause } from "lucide-react";

import { BentoCard } from "@/components/marketing/bento/bento-card";
import { cn } from "@/lib/utils";

const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const PROGRESS = 0.72;

const MODES = ["focus", "pomodoro"] as const;

export function TimerCard({ className }: { className?: string }) {
  const [mode, setMode] = useState<(typeof MODES)[number]>("pomodoro");
  const reduce = useReducedMotion();
  const finalOffset = CIRCUMFERENCE * (1 - PROGRESS);

  return (
    <BentoCard
      accent="var(--bento-blue)"
      label="02 — Timer"
      title="One timer, two modes"
      body="Focus for open sessions, Pomodoro for sprints. Pauses are recorded, not guessed."
      className={className}
    >
      <div className="flex flex-1 flex-col items-center justify-center">
        <div className="relative size-44">
          <svg
            viewBox="0 0 120 120"
            className="relative size-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              stroke="#dbeafe"
              strokeWidth="7"
            />
            {Array.from({ length: 12 }).map((_, index) => (
              <line
                key={index}
                x1="60"
                y1="7"
                x2="60"
                y2="10"
                stroke="rgb(10 37 64 / 0.14)"
                strokeWidth="1.2"
                strokeLinecap="round"
                transform={`rotate(${index * 30} 60 60)`}
              />
            ))}
            <motion.circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              stroke="var(--bento-blue)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              style={{ strokeDashoffset: finalOffset }}
              initial={reduce ? false : { strokeDashoffset: CIRCUMFERENCE }}
              animate={reduce ? undefined : { strokeDashoffset: finalOffset }}
              transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="font-mono text-4xl font-semibold tracking-tight text-bento-ink tabular-nums">
              18:03
            </p>
            <p className="mt-1 font-mono text-mono text-bento-ink-2">of 25:00</p>
          </div>
        </div>

        <div className="mt-4 inline-flex rounded-full bg-bento-tint p-1">
          {MODES.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => setMode(value)}
              className={cn(
                "relative rounded-full px-3.5 py-1 text-mono capitalize transition-colors duration-200 focus-visible:outline-none focus-visible:shadow-focus",
                mode === value
                  ? "text-white"
                  : "text-bento-ink-2 hover:text-bento-ink"
              )}
            >
              {mode === value ? (
                <motion.span
                  layoutId="timer-mode-pill"
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { type: "spring", duration: 0.32, bounce: 0.18 }
                  }
                  className="absolute inset-0 rounded-full bg-bento-blue"
                />
              ) : null}
              <span className="relative">{value}</span>
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 font-mono text-mono text-bento-ink-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-bento-amber px-3 py-1 font-sans text-label font-medium text-bento-ink">
            <Pause className="size-3 fill-current" aria-hidden="true" />
            Pause
          </span>
          next break in 6m 57s
        </div>
      </div>
    </BentoCard>
  );
}
