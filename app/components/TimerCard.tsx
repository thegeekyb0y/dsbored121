"use client";

import type { ReactNode } from "react";
import { Pause, Play, RotateCcw, Square } from "kubai-icons-react/line";

import { cn } from "@/lib/utils";

export type TimerState = "idle" | "running" | "paused" | "loading";

interface TimerCardProps {
  /** Pre-formatted readout, e.g. "18:42". */
  time: string;
  state: TimerState;
  subject?: string;
  isGuest?: boolean;
  /** 0..1 for goal-based modes, null for open-ended sessions. */
  progress?: number | null;
  progressLabel?: string;
  hint?: string;
  modeSlot?: ReactNode;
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

function LivePill() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-pill bg-tint px-2.5 py-1 text-12 font-medium text-ink-2">
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full bg-[color:var(--good)] animate-pulse motion-reduce:animate-none"
      />
      LIVE
    </span>
  );
}

const PRIMARY =
  "inline-flex h-12 items-center justify-center gap-2 rounded-pill bg-[color:var(--accent)] px-6 text-14 font-medium text-white transition-[filter,transform] duration-[var(--duration-ui)] hover:brightness-110 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.98]";

const GHOST =
  "inline-flex h-12 items-center justify-center gap-2 rounded-pill px-5 text-14 font-medium text-ink-2 transition-colors duration-[var(--duration-ui)] hover:bg-tint focus-visible:outline-none focus-visible:shadow-focus";

/**
 * The single timer surface used by both the dashboard column and /timer.
 * All timing, session and persistence logic stays in the caller.
 */
export function TimerCard({
  time,
  state,
  subject,
  isGuest = false,
  progress = null,
  progressLabel,
  hint,
  modeSlot,
  onStart,
  onPause,
  onResume,
  onStop,
  onReset,
  canStop = false,
  startLabel = "Start session",
  variant = "page",
  children,
}: TimerCardProps) {
  const wide = time.length > 5;
  const running = state === "running";
  const paused = state === "paused";
  const loading = state === "loading";

  const pct =
    progress === null ? 0 : Math.round(Math.min(1, Math.max(0, progress)) * 100);

  const primary =
    running && onPause
      ? { label: "Pause", Icon: Pause, onClick: onPause }
      : paused && onResume
        ? { label: "Resume", Icon: Play, onClick: onResume }
        : onStart
          ? { label: startLabel, Icon: Play, onClick: onStart }
          : null;

  return (
    <section
      aria-label="Study timer"
      className={cn(
        "relative flex flex-col rounded-[28px] bg-card text-ink shadow-card",
        "dark:border dark:border-white/6 dark:shadow-none",
        variant === "card"
          ? "p-6 sm:p-8 md:p-10"
          : "w-full max-w-[720px] p-8 md:p-10"
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="text-12 uppercase tracking-[0.14em] text-ink-3">
            Study timer
          </span>
          {running ? <LivePill /> : null}
          {paused ? (
            <span className="rounded-pill bg-tint px-2.5 py-1 text-12 font-medium text-ink-3">
              Paused
            </span>
          ) : null}
        </div>
        {modeSlot}
      </div>

      <div
        role="timer"
        aria-label={`Timer ${time}`}
        className={cn(
          "mt-8 font-mono font-medium tabular-nums tracking-[-0.04em] text-ink transition-colors duration-[var(--duration-ui)]",
          loading && "text-ink-3",
          wide
            ? "text-[40px] leading-none sm:text-[56px] md:text-96"
            : "text-[72px] leading-none sm:text-96 md:text-150"
        )}
      >
        {loading ? "--:--" : time}
      </div>

      <p className="mt-4 min-h-5 text-14 text-ink-3">
        {isGuest ? (
          "Guest session — nothing is saved."
        ) : subject ? (
          <>
            <span>Subject </span>
            <span className="font-medium text-ink-2">{subject}</span>
          </>
        ) : (
          "Pick a subject to start."
        )}
      </p>

      <div
        className={cn(
          "mt-8",
          progress === null && (state === "idle" || isGuest) && "hidden"
        )}
      >
        {progress === null ? (
          <p className="text-12 text-ink-3">
            {hint ?? "Open-ended session — pauses are recorded."}
          </p>
        ) : (
          <>
            <div className="flex items-baseline justify-between gap-3 text-12 text-ink-3">
              <span>{progressLabel}</span>
              <span className="font-mono tabular-nums text-ink-2">{pct}%</span>
            </div>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-label="Session progress"
              className="mt-2 h-1.5 w-full overflow-hidden rounded-pill bg-track"
            >
              <div
                className="h-full rounded-pill bg-[color:var(--accent)] transition-[width] duration-200 ease-out"
                style={{ width: `${pct}%` }}
              />
            </div>
          </>
        )}
      </div>

      {loading ? null : (
        <div className="mt-8 flex flex-wrap items-center gap-2">
          {primary ? (
            <button
              type="button"
              onClick={primary.onClick}
              className={PRIMARY}
            >
              <primary.Icon className="size-4 fill-current" aria-hidden="true" />
              {primary.label}
            </button>
          ) : null}

          {state === "idle" ? null : (
            <>
              <button
                type="button"
                onClick={onStop}
                disabled={!canStop}
                className={cn(
                  GHOST,
                  "hover:text-[color:var(--danger)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-ink-3"
                )}
                title="Stop and save"
              >
                <Square className="size-3.5 fill-current" aria-hidden="true" />
                {isGuest ? "Stop" : "Stop & save"}
              </button>

              <button
                type="button"
                onClick={onReset}
                className={cn(GHOST, "hover:text-ink")}
                title="Reset"
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Reset
              </button>
            </>
          )}
        </div>
      )}

      {children ? <div className="mt-6">{children}</div> : null}
    </section>
  );
}
