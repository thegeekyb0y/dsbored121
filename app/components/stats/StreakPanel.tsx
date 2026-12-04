"use client";

import { Flame } from "lucide-react";
import { Check } from "kubai-icons-react/line";

import type { StatsPagePayload } from "@/app/lib/stats";
import { useSettings, useUpdateSettings } from "@/app/lib/settings-context";
import { SectionHeader, StatsCard } from "@/app/components/stats/StatsCard";
import { StatsTooltip, useStatsTooltip } from "@/app/components/stats/StatsTooltip";
import { SlidingPill } from "@/components/ui/sliding-pill";
import { useSlidingPill } from "@/lib/use-sliding-pill";
import {
  formatDateKey,
  formatDays,
  formatDuration,
} from "@/app/components/stats/format";
import { cn } from "@/lib/utils";

const THRESHOLDS = [1, 2, 3, 4] as const;

export function StreakPanel({ data }: { data: StatsPagePayload }) {
  const { streakThreshold } = useSettings();
  const updateSettings = useUpdateSettings();
  const { tip, bind } = useStatsTooltip();
  const { containerRef, pill } = useSlidingPill(String(streakThreshold));
  const streak = data.streak;
  const progress =
    streak.monthTotal > 0 ? (streak.monthReached / streak.monthTotal) * 100 : 0;

  return (
    <StatsCard className="flex h-full min-w-0 flex-col" delay={600}>
      <SectionHeader
        title="Streak"
        right={`Best ${formatDays(streak.best)}`}
      />

      <div className="mt-4 flex items-center gap-3">
        <Flame
          className="size-10 shrink-0 text-[color:var(--amber)]"
          strokeWidth={1.7}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="text-[34px] font-bold leading-none tracking-[-0.03em] text-ink">
            {streak.current}
          </p>
          <p className="mt-1 text-12 text-ink-2">day streak</p>
        </div>
      </div>

      <p className="mt-5 text-11 text-ink-2">Counts days with at least</p>
      <div
        ref={containerRef}
        className="segment-track relative mt-2 flex items-center gap-1 rounded-pill p-1"
        role="group"
        aria-label="Streak threshold"
      >
        <SlidingPill pill={pill} />
        {THRESHOLDS.map((hours) => (
          <button
            key={hours}
            type="button"
            data-active={streakThreshold === hours}
            aria-pressed={streakThreshold === hours}
            onClick={() => updateSettings({ streakThreshold: hours })}
            className={cn(
              "relative z-10 h-8 flex-1 rounded-pill text-12 font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:shadow-focus",
              streakThreshold === hours
                ? "text-white"
                : "text-ink-2 hover:text-ink"
            )}
          >
            {hours}h
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1">
        {streak.last14.map((day) => {
          const content = (
            <span className="block">
              <span className="block text-12 font-semibold">
                {formatDateKey(day.date, "EEE, MMM d")}
              </span>
              <span className="mt-0.5 block text-[11px] opacity-80">
                {formatDuration(day.seconds)}
                {day.reached ? " · threshold reached" : " · under threshold"}
              </span>
            </span>
          );
          return (
            <button
              key={day.date}
              type="button"
              aria-label={`${formatDateKey(day.date, "EEEE, MMMM d")}: ${formatDuration(day.seconds)}${day.reached ? ", threshold reached" : ""}`}
              className={cn(
                "inline-flex aspect-square w-full items-center justify-center rounded-full border transition-[background-color,border-color,scale] duration-150 hover:scale-110 focus-visible:outline-none focus-visible:shadow-focus",
                day.reached
                  ? "border-[color:var(--azure)] bg-[color:var(--azure)] text-white"
                  : "border-[color:var(--line)] bg-[color:var(--surface-2)] text-transparent"
              )}
              {...bind(content)}
            >
              {day.reached ? (
                <Check className="size-3" aria-hidden="true" />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between gap-2 text-11">
          <span className="text-ink-2">
            {streak.monthReached} of {streak.monthTotal} days reached{" "}
            {streakThreshold}h in {streak.monthLabel}
          </span>
          <span className="tabular-nums text-ink-2">
            {Math.round(progress)}%
          </span>
        </div>
        <div
          className="mt-2 h-1.5 overflow-hidden rounded-pill bg-[color:var(--track)]"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={streak.monthTotal}
          aria-valuenow={streak.monthReached}
          aria-label={`${streak.monthReached} of ${streak.monthTotal} days reached the threshold this month`}
        >
          <div
            className="h-full rounded-pill bg-[color:var(--azure)] transition-[width] duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="sr-only"><table>
        <caption>Last 14 days against the {streakThreshold}-hour threshold</caption>
        <thead>
          <tr>
            <th>Day</th>
            <th>Study time</th>
            <th>Reached</th>
          </tr>
        </thead>
        <tbody>
          {streak.last14.map((day) => (
            <tr key={day.date}>
              <td>{day.date}</td>
              <td>{formatDuration(day.seconds)}</td>
              <td>{day.reached ? "Yes" : "No"}</td>
            </tr>
          ))}
        </tbody>
      </table></div>

      <StatsTooltip tip={tip} />
    </StatsCard>
  );
}
