"use client";

import { useEffect, useState } from "react";

import { LastSevenDays } from "@/app/components/LastSevenDays";
import { Skeleton } from "@/components/ui/skeleton";
import { StreakCard } from "@/app/components/StreakCard";
import { useSettings } from "@/app/lib/settings-context";
import type { StatsPayload } from "@/app/lib/stats";
import { getStats, invalidateStats } from "@/app/lib/stats-client";

function RailSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      {/* Streak */}
      <div className="card-surface rounded-[28px] bg-card p-8 shadow-card dark:border dark:border-white/6 dark:shadow-none">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-3 w-16" />
        </div>
        <div className="mt-5 flex items-end gap-3">
          <Skeleton className="size-9 rounded-full" />
          <Skeleton className="h-12 w-14" />
          <Skeleton className="mb-1.5 h-3 w-16" />
        </div>
        <div className="mt-6 flex items-center justify-between gap-1">
          {Array.from({ length: 7 }, (_, index) => (
            <Skeleton key={index} className="size-7 rounded-full" />
          ))}
        </div>
        <div className="mt-6 border-t border-[color:var(--hairline)] pt-5">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="mt-3 h-1.5 w-full rounded-pill" />
          <Skeleton className="mt-2 h-3 w-28" />
        </div>
      </div>

      {/* Last 7 days */}
      <div className="card-surface rounded-[28px] bg-card p-8 shadow-card dark:border dark:border-white/6 dark:shadow-none">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="mt-4 h-8 w-32" />
        <div className="mt-8 flex h-40 items-end gap-2">
          {[38, 28, 58, 24, 54, 74, 90].map((height, index) => (
            <Skeleton
              key={index}
              className="flex-1 rounded-[10px]"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[color:var(--hairline)] pt-5">
          {[0, 1, 2].map((index) => (
            <div key={index}>
              <Skeleton className="h-5 w-10" />
              <Skeleton className="mt-1.5 h-3 w-16" />
            </div>
          ))}
        </div>
      </div>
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

    const onSessionChanged = () => {
      invalidateStats();
      getStats().then((stats) => {
        if (!cancelled) setData(stats);
      });
    };

    window.addEventListener("focus", onFocus);
    window.addEventListener("kraked:session-changed", onSessionChanged);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("kraked:session-changed", onSessionChanged);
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
