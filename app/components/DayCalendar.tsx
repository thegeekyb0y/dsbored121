"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "kubai-icons-react/line";

import { subjectColor } from "@/lib/subject-colors";
import { cn } from "@/lib/utils";

type CalendarSession = {
  id: string;
  tag: string;
  start: string;
  end: string;
  seconds: number;
};

type Placed = {
  session: CalendarSession;
  startMin: number;
  endMin: number;
  lane: number;
  lanes: number;
};

const WINDOW_DAYS = 7;
const HOUR_HEIGHT = 56;
const PX_PER_MIN = HOUR_HEIGHT / 60;

const dayKeyOf = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const minutesOfDay = (date: Date) =>
  date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;

function formatHour(hour: number) {
  const suffix = hour >= 12 ? "PM" : "AM";
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display} ${suffix}`;
}

function formatClock(value: string) {
  return new Date(value).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDuration(seconds: number) {
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}

/** Groups overlapping sessions and splits them into lanes, so nothing hides. */
function placeSessions(items: CalendarSession[]): Placed[] {
  type Row = { session: CalendarSession; startMin: number; endMin: number };

  const rows: Row[] = items
    .map((session) => {
      const startMin = minutesOfDay(new Date(session.start));
      const endMin = Math.max(
        minutesOfDay(new Date(session.end)),
        startMin + session.seconds / 60,
        startMin + 1
      );
      return { session, startMin, endMin };
    })
    .sort((a, b) => a.startMin - b.startMin || b.endMin - a.endMin);

  const placed: Placed[] = [];
  let cluster: Row[] = [];
  let clusterEnd = -Infinity;

  const flush = () => {
    if (cluster.length === 0) return;
    const laneEnds: number[] = [];
    const lanes = new Map<Row, number>();

    for (const row of cluster) {
      let lane = laneEnds.findIndex((end) => end <= row.startMin);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(row.endMin);
      } else {
        laneEnds[lane] = row.endMin;
      }
      lanes.set(row, lane);
    }

    for (const row of cluster) {
      placed.push({
        session: row.session,
        startMin: row.startMin,
        endMin: row.endMin,
        lane: lanes.get(row) ?? 0,
        lanes: laneEnds.length,
      });
    }

    cluster = [];
    clusterEnd = -Infinity;
  };

  for (const row of rows) {
    if (cluster.length > 0 && row.startMin >= clusterEnd) flush();
    cluster.push(row);
    clusterEnd = Math.max(clusterEnd, row.endMin);
  }
  flush();

  return placed;
}

/**
 * The real day timeline: sessions positioned by wall-clock time, a live now
 * line, and a 7-day strip that drills into a day.
 */
export function DayCalendar() {
  const [now, setNow] = useState<Date | null>(null);
  const [sessions, setSessions] = useState<CalendarSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"day" | "week">("day");
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const scrolledFor = useRef<string | null>(null);

  useEffect(() => {
    // Deferred so the effect body does not set state synchronously.
    const id = setTimeout(() => setNow(new Date()), 0);
    const interval = setInterval(() => setNow(new Date()), 30000);
    return () => {
      clearTimeout(id);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await fetch(`/api/sessions/day?days=${WINDOW_DAYS}`);
        if (!response.ok) return;
        const data = await response.json();
        if (!cancelled) setSessions(data.sessions ?? []);
      } catch {
        // An empty timeline is a fine fallback for a failed fetch.
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    window.addEventListener("focus", load);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", load);
    };
  }, []);

  const days = useMemo(() => {
    if (!now) return [];
    return Array.from({ length: WINDOW_DAYS }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      date.setDate(date.getDate() - (WINDOW_DAYS - 1 - index));
      return date;
    });
  }, [now]);

  const byDay = useMemo(() => {
    const map = new Map<string, CalendarSession[]>();
    for (const session of sessions) {
      const key = dayKeyOf(new Date(session.start));
      const list = map.get(key);
      if (list) list.push(session);
      else map.set(key, [session]);
    }
    return map;
  }, [sessions]);

  const todayKey = now ? dayKeyOf(now) : null;
  const activeKey = selectedDay ?? todayKey;
  const activeDate = useMemo(
    () => days.find((date) => dayKeyOf(date) === activeKey) ?? null,
    [days, activeKey]
  );

  const daySessions = useMemo(
    () => (activeKey ? byDay.get(activeKey) ?? [] : []),
    [byDay, activeKey]
  );

  // A stable 06:00-24:00 grid, stretched only if someone really started
  // before six. One stray late-night session should not squeeze the day.
  const range = useMemo(() => {
    const end = 24 * 60;
    if (daySessions.length === 0) return { start: 6 * 60, end };

    let earliest = Infinity;
    for (const session of daySessions) {
      earliest = Math.min(earliest, minutesOfDay(new Date(session.start)));
    }

    const start = Math.max(0, Math.min(6 * 60, Math.floor(earliest / 60) * 60));
    return { start, end };
  }, [daySessions]);

  const placed = useMemo(() => placeSessions(daySessions), [daySessions]);
  const selected = placed.find((item) => item.session.id === selectedId) ?? null;

  const dayIndex = activeKey ? days.findIndex((date) => dayKeyOf(date) === activeKey) : -1;
  const canGoBack = dayIndex > 0;
  const canGoForward = dayIndex >= 0 && dayIndex < days.length - 1;
  const isToday = activeKey !== null && activeKey === todayKey;

  const totalSeconds = daySessions.reduce((total, item) => total + item.seconds, 0);
  const weekSeconds = sessions.reduce((total, item) => total + item.seconds, 0);

  const nowMin = now ? minutesOfDay(now) : null;

  const move = (delta: number) => {
    if (dayIndex < 0) return;
    const next = days[dayIndex + delta];
    if (!next) return;
    setSelectedDay(dayKeyOf(next));
    setSelectedId(null);
  };

  // Bring "now" (or the first session) into view when the day changes.
  useEffect(() => {
    const element = scrollRef.current;
    if (view !== "day") {
      scrolledFor.current = null;
      return;
    }
    if (!element || !activeKey || loading) return;
    if (scrolledFor.current === activeKey) return;
    scrolledFor.current = activeKey;

    const anchor =
      isToday && nowMin !== null
        ? nowMin
        : (placed[0]?.startMin ?? range.start + 60);
    const offset = Math.max(0, anchor - range.start) * PX_PER_MIN - 120;

    // Wait a frame so the timeline has its final height; scroll anchoring on a
    // growing container otherwise lands somewhere else entirely.
    const frame = requestAnimationFrame(() => {
      element.scrollTop = Math.max(0, offset);
    });

    return () => cancelAnimationFrame(frame);
  }, [activeKey, view, nowMin, placed, range.start, loading, isToday]);

  const hours = Array.from(
    { length: Math.ceil((range.end - range.start) / 60) },
    (_, index) => range.start / 60 + index
  );
  const totalHeight = ((range.end - range.start) / 60) * HOUR_HEIGHT;

  const dateLabel = activeDate
    ? activeDate.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      })
    : "";

  const summary = selected
    ? `${selected.session.tag} · ${formatClock(selected.session.start)} – ${formatClock(
        selected.session.end
      )} · ${formatDuration(selected.session.seconds)}`
    : view === "week"
      ? `${formatDuration(weekSeconds)} across ${sessions.length} ${
          sessions.length === 1 ? "session" : "sessions"
        }`
      : daySessions.length === 0
        ? "No sessions logged"
        : `${formatDuration(totalSeconds)} across ${daySessions.length} ${
            daySessions.length === 1 ? "session" : "sessions"
          }`;

  const showSkeleton = loading || !now;

  return (
    <div className="card-surface flex h-full flex-col rounded-[28px] bg-card p-8 text-ink shadow-card dark:border dark:border-white/6 dark:shadow-none">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-12 uppercase tracking-[0.14em] text-ink-3">
            {view === "week"
              ? "This week"
              : isToday
                ? "Today"
                : activeDate
                  ? activeDate.toLocaleDateString("en-US", { weekday: "long" })
                  : "Day"}
          </p>
          <h2 className="mt-2 truncate text-20 font-semibold text-ink">
            {showSkeleton ? "\u00a0" : view === "week" ? "Last 7 days" : dateLabel}
          </h2>
          <p className="mt-1 truncate text-12 text-ink-3">
            {showSkeleton ? "Loading sessions" : summary}
          </p>
        </div>

        {view === "day" ? (
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => move(-1)}
              disabled={!canGoBack}
              aria-label="Previous day"
              className="inline-flex size-8 items-center justify-center rounded-full text-ink-3 transition-colors duration-[var(--duration-ui)] hover:bg-tint hover:text-ink focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              disabled={!canGoForward}
              aria-label="Next day"
              className="inline-flex size-8 items-center justify-center rounded-full text-ink-3 transition-colors duration-[var(--duration-ui)] hover:bg-tint hover:text-ink focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </header>

      <div className="mt-5 flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 rounded-pill bg-tint p-1 text-12">
          <button
            type="button"
            aria-pressed={view === "day"}
            onClick={() => {
              setView("day");
              setSelectedId(null);
            }}
            className={cn(
              "rounded-pill px-3 py-1 transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus",
              view === "day"
                ? "border border-[color:var(--hairline)] bg-card font-medium text-ink"
                : "text-ink-3 hover:text-ink"
            )}
          >
            Day
          </button>
          <button
            type="button"
            aria-pressed={view === "week"}
            onClick={() => {
              setView("week");
              setSelectedId(null);
            }}
            className={cn(
              "rounded-pill px-3 py-1 transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus",
              view === "week"
                ? "border border-[color:var(--hairline)] bg-card font-medium text-ink"
                : "text-ink-3 hover:text-ink"
            )}
          >
            Week
          </button>
        </div>

        {view === "day" && !isToday ? (
          <button
            type="button"
            onClick={() => {
              setSelectedDay(todayKey);
              setSelectedId(null);
            }}
            className="rounded-full px-2.5 py-1 text-12 font-medium text-[color:var(--accent)] transition-colors duration-[var(--duration-ui)] hover:bg-tint focus-visible:outline-none focus-visible:shadow-focus"
          >
            Today
          </button>
        ) : null}
      </div>

      {showSkeleton ? (
        <div className="mt-6 flex flex-col gap-3" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((row) => (
            <div key={row} className="flex items-start gap-2">
              <span className="h-2 w-9 rounded-pill bg-tint" />
              <span className="h-px flex-1 bg-hairline" />
            </div>
          ))}
        </div>
      ) : view === "week" ? (
        <div className="mt-4 flex flex-col">
          {days.map((date) => {
            const key = dayKeyOf(date);
            const list = byDay.get(key) ?? [];
            const total = list.reduce((sum, item) => sum + item.seconds, 0);
            const current = key === todayKey;

            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setSelectedDay(key);
                  setSelectedId(null);
                  setView("day");
                }}
                className="flex items-center gap-3 border-b border-hairline py-2.5 text-left transition-colors duration-[var(--duration-ui)] last:border-b-0 hover:bg-tint/60 focus-visible:outline-none focus-visible:shadow-focus"
              >
                <span
                  className={cn(
                    "w-8 shrink-0 text-12 capitalize",
                    current ? "font-medium text-ink" : "text-ink-3"
                  )}
                >
                  {date.toLocaleDateString("en-US", { weekday: "short" })}
                </span>
                <span
                  className={cn(
                    "w-5 shrink-0 text-12 tabular-nums",
                    current ? "text-ink-2" : "text-ink-3"
                  )}
                >
                  {date.getDate()}
                </span>
                <span className="relative h-5 min-w-0 flex-1 overflow-hidden rounded-[6px] bg-tint">
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-1/2 w-px bg-card/60"
                  />
                  {list.map((item) => {
                    const start = minutesOfDay(new Date(item.start));
                    const minutes = Math.max(item.seconds / 60, 1);
                    return (
                      <span
                        key={item.id}
                        aria-hidden="true"
                        className="absolute inset-y-0 rounded-[3px]"
                        style={{
                          left: `${(start / (24 * 60)) * 100}%`,
                          width: `${Math.max(0.8, (minutes / (24 * 60)) * 100)}%`,
                          backgroundColor: subjectColor(item.tag),
                        }}
                      />
                    );
                  })}
                </span>
                <span className="w-11 shrink-0 text-right text-12 tabular-nums text-ink-2">
                  {total > 0 ? formatDuration(total) : "—"}
                </span>
              </button>
            );
          })}
        </div>
      ) : daySessions.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-2 rounded-panel bg-tint px-6 py-12 text-center">
          <p className="text-14 font-medium text-ink">No sessions this day</p>
          <p className="max-w-[220px] text-12 text-ink-3">
            Start the timer and the block lands here.
          </p>
        </div>
      ) : (
        <div className="relative mt-4 flex min-h-0 flex-1 flex-col">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-20 h-4 bg-[linear-gradient(to_bottom,var(--card),transparent)]"
          />
          <div
            ref={scrollRef}
            className="min-h-0 flex-1 overflow-y-auto pb-2 pr-1 pt-2 [overflow-anchor:none]"
          >
          <div className="relative" style={{ height: totalHeight }}>
            {hours.map((hour) => {
              const top = (hour * 60 - range.start) * PX_PER_MIN;
              return (
                <div
                  key={hour}
                  aria-hidden="true"
                  className="absolute inset-x-0 flex items-start"
                  style={{ top }}
                >
                  <span className="w-11 shrink-0 -translate-y-1/2 font-mono text-[10px] leading-none text-ink-3">
                    {formatHour(hour)}
                  </span>
                  <span className="ml-2 h-px flex-1 bg-hairline" />
                </div>
              );
            })}

            <div className="absolute inset-y-0 left-[52px] right-0">
              {nowMin !== null &&
              isToday &&
              nowMin >= range.start &&
              nowMin <= range.end ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 z-10"
                  style={{ top: (nowMin - range.start) * PX_PER_MIN }}
                >
                  <div className="relative border-t border-[color:var(--accent)]">
                    <span className="absolute -left-1 -top-[3px] size-1.5 rounded-full bg-[color:var(--accent)]" />
                  </div>
                </div>
              ) : null}

              {placed.map((item) => {
                const color = subjectColor(item.session.tag);
                const top = (item.startMin - range.start) * PX_PER_MIN;
                const height = Math.max(10, (item.endMin - item.startMin) * PX_PER_MIN);
                const width = 100 / item.lanes;
                const active = item.session.id === selectedId;
                const compact = height < 26;
                const showTime = height >= 40;

                return (
                  <button
                    key={item.session.id}
                    type="button"
                    onClick={() =>
                      setSelectedId(active ? null : item.session.id)
                    }
                    aria-pressed={active}
                    aria-label={`${item.session.tag}, ${formatClock(
                      item.session.start
                    )} to ${formatClock(item.session.end)}, ${formatDuration(
                      item.session.seconds
                    )}`}
                    title={`${item.session.tag} · ${formatClock(
                      item.session.start
                    )} – ${formatClock(item.session.end)}`}
                    className={cn(
                      "absolute overflow-hidden border-l-2 px-1.5 text-left transition-[filter] duration-[var(--duration-ui)] hover:brightness-[0.97] focus-visible:outline-none focus-visible:shadow-focus",
                      compact ? "rounded-[4px] py-0" : "rounded-[8px] py-0.5"
                    )}
                    style={{
                      top,
                      height,
                      left: `calc(${item.lane * width}% + 2px)`,
                      width: `calc(${width}% - 4px)`,
                      backgroundColor: `color-mix(in oklab, ${color} ${
                        compact
                          ? "calc(var(--session-tint) * 2)"
                          : "var(--session-tint)"
                      }, transparent)`,
                      borderLeftColor: color,
                      boxShadow: active ? `inset 0 0 0 1.5px ${color}` : undefined,
                    }}
                  >
                    {compact ? null : (
                      <span className="block truncate text-[11px] font-medium leading-[1.35] text-ink">
                        {item.session.tag}
                      </span>
                    )}
                    {showTime ? (
                      <span className="block truncate font-mono text-[10px] leading-[1.35] text-ink-2">
                        {formatClock(item.session.start)}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-6 bg-[linear-gradient(to_top,var(--card),transparent)]"
          />
        </div>
      )}
    </div>
  );
}
