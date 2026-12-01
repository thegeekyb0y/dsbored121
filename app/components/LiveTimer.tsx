"use client";

import { memo } from "react";

import { useNow } from "@/app/lib/client-clock";
import { formatClock } from "@/lib/format-duration";

interface LiveTimerProps {
  startedAt: string;
  completedToday: number;
  className?: string;
}

function LiveTimerBase({
  startedAt,
  completedToday,
  className = "",
}: LiveTimerProps) {
  const now = useNow();
  const start = new Date(startedAt).getTime();
  const currentSessionSeconds = Math.max(
    0,
    Math.floor((now - start) / 1000)
  );
  const totalSeconds = completedToday + currentSessionSeconds;

  return (
    <span className={`font-mono ${className}`}>{formatClock(totalSeconds)}</span>
  );
}

export default memo(LiveTimerBase);
