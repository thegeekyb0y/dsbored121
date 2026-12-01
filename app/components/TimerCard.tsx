"use client";

import type { ReactNode } from "react";
import { Pause, Play, RotateCcw, Square } from "kubai-icons-react/line";

import { cn } from "@/lib/utils";

export type TimerState = "idle" | "running" | "paused" | "loading";

interface TimerCardProps {
  /** Pre-formatted readout, e.g. "18:42". */
  time: string;
  state: TimerState;
  /** Goal readout shown under the bar, e.g. "45:00". */
  goal?: string;
  /** Clock time the session began, e.g. "7:18 PM". */
  since?: string;
  isGuest?: boolean;
  /** 0..1, or null to hide the bar. */
  progress?: number | null;
  modeSlot?: ReactNode;
  subjectSlot?: ReactNode;
  onStart?: () => void;
  onPause?: () => void;
  onResume?: () => void;
  onStop?: () => void;
  onReset?: () => void;
  canStop?: boolean;
  startLabel?: string;
  variant?: "page" | "card";
  children?: ReactNode;
}

const CONTROL =
  "inline-flex h-14 items-center justify-center gap-2 rounded-[18px] px-7 text-16 font-medium transition-[filter,transform,background-color,color] duration-[var(--duration-ui)] hover:scale-[1.02] hover:brightness-105 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97]";

/**
 * The single timer surface used by both the dashboard column and /timer.
 * All timing, session and persistence logic stays in the caller.
 */
export function TimerCard({
  time,
  state,
  goal = "45:00",
  since,
  isGuest = false,
  progress = null,
  modeSlot,
  subjectSlot,
  onStart,
  onPause,
  onResume,
  onStop,
  onReset,
  canStop = false,
  startLabel = "Start study session",
  variant = "page",
  children,
}: TimerCardProps) {
  const wide = time.length > 5;
  const running = state === "running";
  const paused = state === "paused";
  const idle = state === "idle";
  const loading = state === "loading";

  const pct =
    progress === null ? 0 : Math.round(Math.min(1, Math.max(0, progress)) * 100);

  return (
    <section
      aria-label="Study timer"
      className={cn(
        "timer-surface timer-card card-surface card-lift relative flex flex-col overflow-hidden rounded-[28px] bg-card text-ink shadow-card",
        "dark:border dark:border-white/6 dark:shadow-none",
        variant === "card"
          ? "p-6 sm:p-8 md:p-10"
          : "w-full max-w-[760px] p-6 sm:p-8 md:p-10"
      )}
    >
      {/* Soft cyan bloom, light mode only. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-28 size-[360px] rounded-full bg-[radial-gradient(circle_at_center,rgba(0,194,255,0.32),transparent_62%)] dark:hidden"
      />

      <header className="relative flex flex-wrap items-center justify-between gap-3">
        {modeSlot}
        {subjectSlot}
      </header>

      {running || paused ? (
        <p className="relative mt-8 flex items-center justify-center gap-2 text-12 uppercase tracking-[0.16em] text-ink-3 dark:text-white/70">
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 rounded-full",
              running
                ? "bg-[color:var(--mint)] animate-pulse motion-reduce:animate-none"
                : "bg-[color:var(--amber)]"
            )}
          />
          {running ? "Session running" : "Paused"}
          {running && since ? (
            <span className="text-ink-3/80 dark:text-white/50">· since {since}</span>
          ) : null}
        </p>
      ) : null}

      <div className="relative flex flex-1 flex-col items-center justify-center py-6">
        <p
          role="timer"
          aria-label={`Timer ${time}`}
          className={cn(
            "font-mono font-semibold tabular-nums tracking-[-0.05em] transition-colors duration-[var(--duration-ui)]",
            wide ? "timer-digits-wide" : "timer-digits",
            idle || loading
              ? "text-ink-3/70 dark:text-white/45"
              : "text-ink dark:text-white"
          )}
        >
          {loading ? "--:--" : time}
        </p>

        {!idle && !loading && progress !== null ? (
          <div className="mt-8 w-full max-w-[520px]">
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-label="Session progress"
              className="h-1.5 w-full overflow-hidden rounded-pill bg-track dark:bg-white/20"
            >
              <div
                className="h-full rounded-pill bg-[color:var(--accent)] transition-[width] duration-[var(--duration-ui)] ease-out dark:bg-white"
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="mt-3 text-center text-12 text-ink-3 dark:text-white/70">
              of {goal} goal
            </p>
          </div>
        ) : null}

        {!loading ? (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {idle ? (
              onStart ? (
                <button
                  type="button"
                  onClick={onStart}
                  className={cn(
                    CONTROL,
                    "morph-in min-w-[240px] bg-[color:var(--accent)] text-white"
                  )}
                >
                  <Play className="size-4 fill-current" aria-hidden="true" />
                  {startLabel}
                </button>
              ) : null
            ) : (
              <>
                <button
                  key={running ? "pause" : "resume"}
                  type="button"
                  onClick={running ? onPause : onResume}
                  className={cn(
                    CONTROL,
                    "morph-in bg-[color:var(--amber)] text-[#08233d]"
                  )}
                >
                  {running ? (
                    <Pause className="size-4 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="size-4 fill-current" aria-hidden="true" />
                  )}
                  {running ? "Pause" : "Resume"}
                </button>

                <button
                  type="button"
                  onClick={onStop}
                  disabled={!canStop}
                  className={cn(
                    CONTROL,
                    "bg-[color:var(--accent)] text-white disabled:cursor-not-allowed disabled:opacity-40"
                  )}
                >
                  <Square className="size-3.5 fill-current" aria-hidden="true" />
                  {isGuest ? "Stop" : "Stop & Save"}
                </button>

                <button
                  type="button"
                  onClick={onReset}
                  aria-label="Reset"
                  className={cn(
                    CONTROL,
                    "w-14 px-0 border border-[color:var(--hairline)] bg-card text-ink-2 dark:border-white/25 dark:bg-white/10 dark:text-white"
                  )}
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        ) : null}
      </div>

      <p className="relative mt-2 text-center text-12 text-ink-3 dark:text-white/60">
        {isGuest
          ? "Guest session — nothing is saved."
          : "Pauses are recorded, not estimated"}
      </p>

      {children ? <div className="relative mt-6">{children}</div> : null}
    </section>
  );
}
