"use client";

import { useEffect, useState } from "react";
import { Flame } from "kubai-icons-react/line";

/**
 * Top card of the rail. The full treatment (day circles, goal, empty state)
 * lands in the streak step; this reads the same endpoint as the weekly card.
 */
export function StreakCard() {
  const [streak, setStreak] = useState<number | null>(null);
  const [best, setBest] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await fetch("/api/sessions/stats");
        if (!response.ok) return;
        const data = await response.json();
        if (cancelled) return;
        setStreak(data.insights?.currentStreak ?? 0);
        setBest(data.insights?.longestStreak ?? 0);
      } catch {
        if (!cancelled) setStreak(0);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      aria-label="Streak"
      className="card-surface rounded-[28px] bg-card p-8 text-ink shadow-card dark:border dark:border-white/6 dark:shadow-none"
    >
      <header className="flex items-start justify-between gap-3">
        <p className="text-12 uppercase tracking-[0.14em] text-ink-3">Streak</p>
        {best > 0 ? (
          <p className="text-12 text-ink-3">Best {best} days</p>
        ) : null}
      </header>

      <div className="mt-5 flex items-end gap-4">
        <Flame
          className="size-10 shrink-0 text-[color:var(--amber)]"
          aria-hidden="true"
        />
        <p className="text-[56px] font-semibold leading-none tracking-tight text-ink">
          {streak ?? "—"}
        </p>
        <p className="pb-2 text-14 leading-tight text-ink-2">day streak</p>
      </div>
    </section>
  );
}
