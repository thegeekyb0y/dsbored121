"use client";

import { useCountUp } from "@/app/hooks/useCountUp";
import type { ActivityPoint, DayPoint } from "@/app/lib/stats";
import { formatMinutes } from "@/lib/duration";
import { cn } from "@/lib/utils";

function sum(points: ActivityPoint[]) {
  return points.reduce((total, point) => total + point.minutes, 0);
}

export function LastSevenDays({
  days,
  sessions,
  monthActivity,
}: {
  days: DayPoint[];
  sessions: number;
  monthActivity: ActivityPoint[];
}) {
  const total = days.reduce((sum, day) => sum + day.minutes, 0);
  const totalDisplay = useCountUp(total);
  const max = Math.max(...days.map((day) => day.minutes), 1);
  const todayIndex = days.length - 1;
  const peakIndex = days.reduce(
    (best, day, index) => (day.minutes > days[best].minutes ? index : best),
    0
  );

  const last7 = monthActivity.length >= 7 ? sum(monthActivity.slice(-7)) : total;
  const prev7 = monthActivity.length >= 14 ? sum(monthActivity.slice(-14, -7)) : 0;
  // Only compare once there is a real baseline; a 40 minute week should not
  // report a five-digit percentage.
  const delta =
    prev7 >= 60
      ? Math.max(-999, Math.min(999, Math.round(((last7 - prev7) / prev7) * 100)))
      : null;

  const average = sessions > 0 ? Math.round(total / sessions) : 0;
  const bestDay = days.reduce<DayPoint | null>(
    (best, day) => (best && best.minutes >= day.minutes ? best : day),
    null
  );

  return (
    <section
      aria-label="Last 7 days"
      className="card-lift card-surface rounded-[28px] bg-card p-8 text-ink shadow-card dark:border dark:border-white/6 dark:shadow-none"
    >
      <h2 className="text-16 font-semibold text-ink">Last 7 days</h2>

      <p className="mt-4 text-32 font-semibold tracking-tight text-ink">
        {formatMinutes(totalDisplay)}
      </p>
      {delta !== null ? (
        <p
          className={cn(
            "mt-1 text-12 font-medium",
            delta >= 0 ? "text-[color:var(--mint)]" : "text-[color:var(--danger)]"
          )}
        >
          {delta >= 0 ? "+" : ""}
          {delta}% from last week
        </p>
      ) : null}

      <div className="mt-8 flex h-40 items-end gap-2" aria-hidden="true">
        {days.map((day, index) => {
          const isToday = index === todayIndex;
          const height = day.minutes > 0 ? Math.max(6, (day.minutes / max) * 100) : 3;

          return (
            <div
              key={day.date}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
            >
              {index === peakIndex && day.minutes > 0 ? (
                <span className="whitespace-nowrap text-[10px] text-ink-3">
                  {formatMinutes(day.minutes)}
                </span>
              ) : null}
              <div
                className="bar-grow w-full rounded-[10px] transition-[height] duration-[var(--duration-ui)]"
                style={{
                  height: `${height}%`,
                  animationDelay: `${index * 40}ms`,
                  backgroundColor:
                    index === peakIndex
                      ? "var(--accent)"
                      : "color-mix(in oklab, var(--accent) 18%, transparent)",
                }}
              />
              <span
                className={cn(
                  "text-[11px]",
                  isToday ? "font-medium text-ink-2" : "text-ink-3"
                )}
              >
                {day.day.slice(0, 1)}
              </span>
            </div>
          );
        })}
      </div>

      <ul className="sr-only">
        {days.map((day) => (
          <li key={day.date}>
            {day.day}: {day.minutes} minutes
          </li>
        ))}
      </ul>

      <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[color:var(--hairline)] pt-5">
        <div>
          <p className="text-20 font-semibold text-ink">{sessions}</p>
          <p className="mt-0.5 text-12 text-ink-3">Sessions</p>
        </div>
        <div>
          <p className="text-20 font-semibold text-ink">
            {average > 0 ? formatMinutes(average) : "—"}
          </p>
          <p className="mt-0.5 text-12 text-ink-3">Avg session</p>
        </div>
        <div>
          <p className="text-20 font-semibold text-ink">
            {bestDay && bestDay.minutes > 0 ? bestDay.day : "—"}
          </p>
          <p className="mt-0.5 text-12 text-ink-3">Best day</p>
        </div>
      </div>
    </section>
  );
}
