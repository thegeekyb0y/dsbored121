"use client";

import { useEffect, useState } from "react";

import { LastSevenDays } from "@/app/components/LastSevenDays";
import { StreakCard } from "@/app/components/StreakCard";
import { useSettings } from "@/app/lib/settings-context";
import type { StatsPayload } from "@/app/lib/stats";
import { getStats } from "@/app/lib/stats-client";

function RailSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      {[0, 1].map((index) => (
        <div
          key={index}
          className="card-surface rounded-[28px] bg-card p-8 shadow-card dark:border dark:border-white/6 dark:shadow-none"
        >
          <div className="h-4 w-24 rounded-pill bg-[color:var(--tint)]" />
          <div className="mt-6 h-10 w-32 rounded-card bg-[color:var(--tint)]" />
          <div className="mt-6 h-24 w-full rounded-card bg-[color:var(--tint)]" />
        </div>
      ))}
    </div>
  );
}

/** Both rail cards share one stats request. */
export function DashboardRail() {
  const { goalHours } = useSettings();
  const [data, setData] = useState<StatsPayload | null>(null);

  useEffect(() => {
    let cancelled = false;

    getStats().then((stats) => {
      if (!cancelled) setData(stats);
    });

    const onFocus = () => {
      getStats().then((stats) => {
        if (!cancelled) setData(stats);
      });
    };
    window.addEventListener("focus", onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  if (!data) return <RailSkeleton />;

  const days = data.dailyData ?? [];

  return (
    <div className="flex flex-col gap-6">
      <StreakCard
        days={days}
        streak={data.insights?.currentStreak ?? 0}
        best={data.insights?.longestStreak ?? 0}
        goalHours={goalHours}
      />
      <LastSevenDays
        days={days}
        sessions={data.week?.sessionCount ?? 0}
        monthActivity={data.monthActivity ?? []}
      />
    </div>
  );
}
