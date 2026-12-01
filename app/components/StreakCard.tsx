"use client";

import { Check, Flame } from "kubai-icons-react/line";

import { useCountUp } from "@/app/hooks/useCountUp";
import type { DayPoint } from "@/app/lib/stats";
import { formatMinutes } from "@/lib/duration";
import { cn } from "@/lib/utils";

export function StreakCard({
  days,
  streak,
  best,
  goalHours,
}: {
  days: DayPoint[];
  streak: number;
  best: number;
  goalHours: number;
}) {
  const streakDisplay = useCountUp(streak);
  const todayMinutes = days[days.length - 1]?.minutes ?? 0;
  const goalMinutes = Math.max(1, goalHours * 60);
  const pct = Math.min(100, Math.round((todayMinutes / goalMinutes) * 100));
  const remaining = Math.max(0, goalMinutes - todayMinutes);
  const todaySeconds = days[days.length - 1]?.seconds ?? 0;
  const todayLabel =
    todayMinutes === 0 && todaySeconds > 0 ? "<1m" : formatMinutes(todayMinutes);

  return (
    <section
      aria-label="Streak"
      className="card-lift card-surface flame-hover rounded-[28px] bg-card p-8 text-ink shadow-card dark:border dark:border-white/6 dark:shadow-none"
    >
      <header className="flex items-start justify-between gap-3">
        <h2 className="text-16 font-semibold text-ink">Streak</h2>
        {best > 0 ? (
          <p className="text-12 text-ink-3">Best {best} days</p>
        ) : null}
      </header>

      <div className="mt-4 flex items-end gap-3">
        <Flame
          className="flame size-9 shrink-0 text-[color:var(--amber)]"
          aria-hidden="true"
        />
        <p className="text-[56px] font-semibold leading-[0.9] tracking-tight text-ink tabular-nums">
          {streakDisplay}
        </p>
        <p className="pb-1.5 text-14 text-ink-2">day streak</p>
      </div>

      {streak === 0 ? (
        <p className="mt-2 text-12 text-ink-3">
          A session today starts your streak.
        </p>
      ) : null}

      <ol className="mt-6 flex items-center justify-between gap-1">
        {days.map((day, index) => {
          const isToday = index === days.length - 1;
          const done = (day.seconds ?? 0) > 0 || day.minutes > 0;

          return (
            <li key={day.date} className="flex flex-col items-center gap-1.5">
              <span
                style={{ animationDelay: `${index * 50}ms` }}
                aria-label={`${day.day}: ${
                  done ? "studied" : isToday ? "today, not yet" : "missed"
                }`}
                className={cn(
                  "dot-pop inline-flex size-7 items-center justify-center rounded-full border-2",
                  done
                    ? "border-[color:var(--accent)] bg-[color:var(--accent)] text-white"
                    : isToday
                      ? "border-[color:var(--amber)] text-[color:var(--amber)]"
                      : "border-[color:var(--hairline)]"
                )}
              >
                {done ? (
                  <Check className="size-3.5" aria-hidden="true" />
                ) : isToday ? (
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-current"
                  />
                ) : null}
              </span>
              <span
                className={cn(
                  "text-[10px] uppercase tracking-wide",
                  isToday ? "text-ink-2" : "text-ink-3"
                )}
              >
                {day.day.slice(0, 1)}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 border-t border-[color:var(--hairline)] pt-5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-14 font-medium text-ink">Daily goal</p>
          <p className="text-12 text-ink-3">
            {todayLabel} of {goalHours}h
          </p>
        </div>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-label="Daily goal progress"
          className="mt-3 h-1.5 w-full overflow-hidden rounded-pill bg-track"
        >
          <div
            className="h-full rounded-pill bg-[color:var(--accent)] transition-[width] duration-200 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-2 text-12 text-ink-3">
          {remaining > 0
            ? `${formatMinutes(remaining)} to go today`
            : "Goal met — nice work."}
        </p>
      </div>
    </section>
  );
}
