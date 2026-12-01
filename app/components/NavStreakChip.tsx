"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Flame } from "kubai-icons-react/line";

import { getStats } from "@/app/lib/stats-client";

/** The reference's flame chip in the nav. Hidden until there is a streak. */
export function NavStreakChip() {
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getStats().then((stats) => {
      if (!cancelled) setStreak(stats.insights?.currentStreak ?? 0);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (streak <= 0) return null;

  return (
    <Link
      href="/stats"
      className="hidden items-center gap-2 rounded-pill border border-white/25 bg-white/15 px-3 py-1.5 text-12 font-medium text-white backdrop-blur-md transition-colors duration-[var(--duration-ui)] hover:bg-white/25 focus-visible:outline-none focus-visible:shadow-focus lg:inline-flex"
    >
      <Flame className="size-4 text-[color:var(--amber)]" aria-hidden="true" />
      {streak} {streak === 1 ? "day" : "days"}
    </Link>
  );
}
