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
      accent="var(--accent-vivid-3)"
      label="02 — Timer"
      title="One timer, two modes"
      body="Focus for open sessions, Pomodoro for sprints. Pauses are recorded, not guessed."
      className={className}
    >
      <div className="flex flex-1 flex-col items-center justify-center">
        <div className="relative size-44">
          <div
            aria-hidden="true"
            className="absolute inset-8 rounded-full bg-[radial-gradient(circle,var(--card-accent),transparent_70%)] opacity-30 blur-2xl"
          />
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
              stroke="rgb(255 255 255 / 0.09)"
              strokeWidth="4"
            />
            {Array.from({ length: 12 }).map((_, index) => (
              <line
                key={index}
                x1="60"
                y1="5.5"
                x2="60"
                y2="9.5"
                stroke={
                  index % 3 === 0
                    ? "rgb(255 255 255 / 0.3)"
                    : "rgb(255 255 255 / 0.14)"
                }
                strokeWidth="1.4"
                strokeLinecap="round"
                transform={`rotate(${index * 30} 60 60)`}
              />
            ))}
            <motion.circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              stroke="var(--card-accent)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              style={{ strokeDashoffset: finalOffset }}
              initial={reduce ? false : { strokeDashoffset: CIRCUMFERENCE }}
              whileInView={reduce ? undefined : { strokeDashoffset: finalOffset }}
              viewport={{ once: true, margin: "-60px" }}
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

        <div className="mt-4 inline-flex rounded-pill border border-white/10 bg-black/25 p-1">
          {MODES.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => setMode(value)}
              className={cn(
                "relative rounded-pill px-3 py-1 text-mono capitalize transition-colors duration-200 focus-visible:outline-none focus-visible:shadow-focus",
                mode === value
                  ? "text-bento-ink"
                  : "text-bento-ink-2 hover:text-bento-ink"
              )}
            >
              {mode === value ? (
                <motion.span
                  layoutId="timer-mode-pill"
                  transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.32, bounce: 0.18 }}
                  className="absolute inset-0 rounded-pill bg-white/10"
                />
              ) : null}
              <span className="relative">{value}</span>
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 font-mono text-mono text-bento-ink-2">
          <span className="inline-flex items-center gap-1.5 rounded-pill bg-[var(--card-accent)] px-2.5 py-1 font-sans text-label font-medium text-[#0b1622]">
            <Pause className="size-3 fill-current" aria-hidden="true" />
            Pause
          </span>
          next break in 6m 57s
        </div>
      </div>
    </BentoCard>
  );
}
