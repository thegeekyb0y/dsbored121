"use client";

import { useMemo } from "react";
import { addDays, format } from "date-fns";

import type { StatsPagePayload, StatsSessionBlock } from "@/app/lib/stats";
import { SectionHeader, StatsCard } from "@/app/components/stats/StatsCard";
import { StatsTooltip, useStatsTooltip } from "@/app/components/stats/StatsTooltip";
import {
  formatClock,
  formatDuration,
} from "@/app/components/stats/format";
import { cn } from "@/lib/utils";

const START = 6 * 60;
const END = 26 * 60;
const SPAN = END - START;

function keyOf(date: Date) {
  return format(date, "yyyy-MM-dd");
}

function pct(minutes: number) {
  return ((minutes - START) / SPAN) * 100;
}

function blockContent(session: StatsSessionBlock) {
  return (
    <span className="block">
      <span className="block text-12 font-semibold">{session.label}</span>
      <span className="mt-0.5 block text-[11px] opacity-80">
        {formatClock(session.startMinutes)} – {formatClock(session.endMinutes)}
      </span>
      <span className="block text-[11px] opacity-80">
        {formatDuration(session.seconds)}
      </span>
    </span>
  );
}

export function WeekGlance({ data }: { data: StatsPagePayload }) {
  const { tip, bind } = useStatsTooltip();
  const today = useMemo(
    () => (data.generatedAt ? new Date(data.generatedAt) : new Date()),
    [data.generatedAt]
  );
  const todayKey = keyOf(today);
  const days = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = addDays(today, -index);
      const key = keyOf(date);
      const sessions = data.sessions
        .filter((session) => session.date === key)
        .sort((a, b) => a.startMinutes - b.startMinutes);
      return {
        key,
        date,
        sessions,
        seconds: sessions.reduce((sum, session) => sum + session.seconds, 0),
      };
    });
  }, [data.sessions, today]);

  const subjects = useMemo(() => {
    const map = new Map<string, { label: string; color: string }>();
    for (const day of days) {
      for (const session of day.sessions) {
        if (!map.has(session.subject)) {
          map.set(session.subject, {
            label: session.label,
            color: session.color,
          });
        }
      }
    }
    return Array.from(map.values());
  }, [days]);

  const hasSessions = days.some((day) => day.sessions.length > 0);

  return (
    <StatsCard className="flex h-full min-w-0 flex-col" delay={360}>
      <SectionHeader title="Your week at a glance" right="Last 7 days" />

      <div className="mt-4 w-full min-w-0">
        <div className="grid grid-cols-1 items-center gap-2 text-[10px] text-ink-2 min-[700px]:grid-cols-[72px_minmax(0,1fr)_64px]">
          <span className="hidden min-[700px]:block" />
          <div className="relative h-4">
            {(
              [
                { minutes: 6 * 60, label: "6a", align: "left" },
                { minutes: 12 * 60, label: "12p", align: "center" },
                { minutes: 18 * 60, label: "6p", align: "center" },
                { minutes: 24 * 60, label: "12a", align: "center" },
                { minutes: 26 * 60, label: "2a", align: "right" },
              ] as const
            ).map(({ minutes, label, align }) => (
              <span
                key={label}
                className={cn(
                  "absolute top-0",
                  align === "left"
                    ? ""
                    : align === "right"
                      ? "-translate-x-full"
                      : "-translate-x-1/2"
                )}
                style={{ left: `${pct(minutes)}%` }}
              >
                {label}
              </span>
            ))}
          </div>
          <span className="hidden min-[700px]:block" />
        </div>

        <div className="mt-1 flex flex-col gap-2 min-[700px]:gap-1.5">
          {days.map((day) => (
            <div
              key={day.key}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 py-0.5 min-[700px]:grid-cols-[72px_minmax(0,1fr)_64px]"
            >
              <div className="min-w-0">
                <p className="flex items-baseline gap-1.5 truncate text-11 font-medium">
                  <span
                    className={
                      day.key === todayKey ? "text-ink" : "text-ink-2"
                    }
                  >
                    {format(day.date, "EEE")}
                  </span>
                  <span className="text-[10px] font-normal text-ink-2">
                    {format(day.date, "M/d")}
                  </span>
                </p>
              </div>
              <span className="text-right text-11 font-medium tabular-nums text-ink-2 min-[700px]:hidden">
                {formatDuration(day.seconds)}
              </span>
              <div className="relative col-span-2 h-8 rounded-[7px] bg-[color:var(--surface-2)]/45 min-[700px]:col-span-1 min-[700px]:h-7">
                {day.sessions.map((session) => {
                  const start = Math.max(START, session.startMinutes);
                  const end = Math.min(END, session.endMinutes);
                  if (end <= start) return null;
                  const width = Math.max(0.8, pct(end) - pct(start));
                  const content = blockContent(session);
                  return (
                    <button
                      key={session.id}
                      type="button"
                      className="absolute top-1/2 h-5 -translate-y-1/2 rounded-[5px] transition-[scale,box-shadow] duration-150 hover:z-20 hover:scale-[1.08] focus-visible:z-20 focus-visible:outline-none focus-visible:shadow-focus"
                      style={{
                        left: `${pct(start)}%`,
                        width: `${width}%`,
                        backgroundColor: session.color,
                      }}
                      aria-label={`${session.label}, ${formatClock(session.startMinutes)} to ${formatClock(session.endMinutes)}, ${formatDuration(session.seconds)}`}
                      {...bind(content)}
                    />
                  );
                })}
              </div>
              <span className="hidden text-right text-11 font-medium tabular-nums text-ink-2 min-[700px]:block">
                {formatDuration(day.seconds)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {!hasSessions ? (
        <p className="mt-3 text-12 text-ink-2">
          No sessions in the last 7 days.
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          {subjects.map((subject) => (
            <span
              key={subject.label}
              className="inline-flex items-center gap-1.5 text-11 text-ink-2"
            >
              <span
                aria-hidden="true"
                className="size-2 rounded-full"
                style={{ backgroundColor: subject.color }}
              />
              {subject.label}
            </span>
          ))}
        </div>
      )}

      <div className="sr-only"><table>
        <caption>Last 7 days by session</caption>
        <thead>
          <tr>
            <th>Day</th>
            <th>Subject</th>
            <th>Start</th>
            <th>End</th>
            <th>Duration</th>
          </tr>
        </thead>
        <tbody>
          {days.flatMap((day) =>
            day.sessions.map((session) => (
              <tr key={session.id}>
                <td>{format(day.date, "EEEE, MMM d")}</td>
                <td>{session.label}</td>
                <td>{formatClock(session.startMinutes)}</td>
                <td>{formatClock(session.endMinutes)}</td>
                <td>{formatDuration(session.seconds)}</td>
              </tr>
            ))
          )}
        </tbody>
      </table></div>

      <StatsTooltip tip={tip} />
    </StatsCard>
  );
}
