"use client";

import { useEffect, useState } from "react";
import { Flame, RotateCw } from "kubai-icons-react/line";

import { cn } from "@/lib/utils";

interface DayData {
  date: string;
  day: string;
  minutes: number;
}

interface StatsPayload {
  dailyData?: DayData[];
  week?: { totalMinutes: number; sessionCount: number };
  insights?: { currentStreak: number; longestStreak: number };
}

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}

export default function WeeklyStatsWidget({
  refreshTrigger,
}: {
  refreshTrigger: number;
}) {
  const [data, setData] = useState<DayData[]>([]);
  const [weekMinutes, setWeekMinutes] = useState(0);
  const [sessionCount, setSessionCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/sessions/stats");
      if (res.ok) {
        const json: StatsPayload = await res.json();
        const days = json.dailyData ?? [];
        setData(days);
        setWeekMinutes(
          json.week?.totalMinutes ??
            days.reduce((total, day) => total + day.minutes, 0)
        );
        setSessionCount(json.week?.sessionCount ?? 0);
        setStreak(json.insights?.currentStreak ?? 0);
        setBest(json.insights?.longestStreak ?? 0);
      }
    } catch (error) {
      console.error("Failed to fetch stats", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshTrigger]);

  const max = Math.max(...data.map((day) => day.minutes), 1);
  const activeDays = data.filter((day) => day.minutes > 0).length;
  const todayKey = data[data.length - 1]?.date;

  return (
    <section
      aria-label="Weekly progress"
      className="card-surface flex flex-col rounded-[28px] bg-card p-6 text-ink shadow-card sm:p-8 dark:border dark:border-white/6 dark:shadow-none"
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-12 uppercase tracking-[0.14em] text-ink-3">
            This week
          </p>
          <p className="mt-2 font-mono text-32 font-medium tabular-nums text-ink">
            {loading ? "—" : formatDuration(weekMinutes)}
          </p>
          <p className="mt-1 text-12 text-ink-3">
            {loading
              ? "Loading sessions"
              : `${sessionCount} ${
                  sessionCount === 1 ? "session" : "sessions"
                } · ${activeDays} ${activeDays === 1 ? "day" : "days"} active`}
          </p>
        </div>

        <button
          type="button"
          aria-label="Refresh weekly progress"
          onClick={fetchStats}
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-ink-3 transition-colors duration-[var(--duration-ui)] hover:bg-tint hover:text-ink focus-visible:outline-none focus-visible:shadow-focus"
        >
          <RotateCw
            className={cn("size-4", loading && "animate-spin motion-reduce:animate-none")}
            aria-hidden="true"
          />
        </button>
      </header>

      <div className="mt-6 flex items-center justify-between gap-3 rounded-pill bg-tint px-4 py-2.5">
        <span className="inline-flex min-w-0 items-center gap-2 text-14 font-medium text-ink">
          <Flame
            className={cn(
              "size-4 shrink-0 text-[color:var(--amber)]",
              streak === 0 && "opacity-40"
            )}
            aria-hidden="true"
          />
          <span className="truncate">
            {streak > 0
              ? `${streak} day${streak === 1 ? "" : "s"} streak`
              : "No streak yet"}
          </span>
        </span>
        {best > 0 ? (
          <span className="shrink-0 text-12 text-ink-3">Best {best}</span>
        ) : null}
      </div>

      <div className="mt-6 flex items-end justify-between gap-2 sm:mt-8" aria-hidden="true">
        {loading && data.length === 0
          ? Array.from({ length: 7 }, (_, index) => (
              <div key={index} className="flex flex-1 flex-col items-center gap-2">
                <div className="h-16 w-full rounded-[6px] bg-tint sm:h-20" />
                <div className="h-2 w-3 rounded-pill bg-tint" />
              </div>
            ))
          : data.map((day) => {
              const isToday = day.date === todayKey;
              const height = day.minutes > 0 ? (day.minutes / max) * 100 : 0;

              return (
                <div
                  key={day.date}
                  className="flex min-w-0 flex-1 flex-col items-center gap-2"
                >
                  <div className="flex h-20 w-full items-end sm:h-24">
                    <div
                      className={cn(
                        "w-full rounded-[6px] transition-[height] duration-[var(--duration-ui)]",
                        day.minutes === 0 && "h-1 bg-track"
                      )}
                      style={
                        day.minutes > 0
                          ? {
                              height: `${Math.max(6, height)}%`,
                              backgroundColor: isToday
                                ? "var(--accent)"
                                : "color-mix(in oklab, var(--accent) 60%, transparent)",
                            }
                          : undefined
                      }
                    />
                  </div>
                  <span
                    className={cn(
                      "text-12",
                      isToday ? "font-medium text-ink" : "text-ink-3"
                    )}
                  >
                    {day.day.slice(0, 1)}
                  </span>
                </div>
              );
            })}
      </div>

      <ul className="sr-only">
        {data.map((day) => (
          <li key={day.date}>
            {day.day}: {day.minutes} minutes
          </li>
        ))}
      </ul>
    </section>
  );
}
