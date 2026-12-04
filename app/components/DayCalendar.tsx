"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight } from "kubai-icons-react/line";

import { Skeleton } from "@/components/ui/skeleton";
import { SlidingPill } from "@/components/ui/sliding-pill";
import { useSlidingPill } from "@/lib/use-sliding-pill";
import { subjectColor } from "@/lib/subject-colors";
import { cn } from "@/lib/utils";

type CalendarSession = {
  id: string;
  tag: string;
  start: string;
  end: string;
  seconds: number;
  live?: boolean;
};

type Placed = {
  session: CalendarSession;
  startMin: number;
  endMin: number;
  lane: number;
  lanes: number;
};

const WINDOW_DAYS = 7;
const DAY_START = 9 * 60;
const DAY_END = 22 * 60;
const SPAN = DAY_END - DAY_START;

const dayKeyOf = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const minutesOfDay = (date: Date) =>
  date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;

const percentOf = (minutes: number) =>
  ((Math.min(DAY_END, Math.max(DAY_START, minutes)) - DAY_START) / SPAN) * 100;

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

function clockFromMinutes(minutes: number) {
  const date = new Date();
  date.setHours(0, minutes, 0, 0);
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDuration(seconds: number) {
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours}h` : `${hours}h ${String(rest).padStart(2, "0")}m`;
}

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

export function DayCalendar() {
  const [now, setNow] = useState<Date | null>(null);
  const [sessions, setSessions] = useState<CalendarSession[]>([]);
  const [active, setActive] = useState<{ tag: string; startedAt: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [view, setView] = useState<"day" | "week">("day");
  const { containerRef: viewTrackRef, pill: viewPill } = useSlidingPill(view);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [hoverMin, setHoverMin] = useState<number | null>(null);
  const [slot, setSlot] = useState<number | null>(null);
  const [tooltip, setTooltip] = useState<{
    session: CalendarSession;
    rect: DOMRect;
  } | null>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const hasActiveSession = active !== null;

  useEffect(() => {
    const id = setTimeout(() => setNow(new Date()), 0);
    let interval: ReturnType<typeof setInterval> | null = null;

    const tick = () => {
      setNow(new Date());
      // Keep the live block and the tracked total honest.
      setReloadKey((key) => key + 1);
    };

    const stop = () => {
      if (interval === null) return;
      clearInterval(interval);
      interval = null;
    };

    const start = () => {
      if (interval !== null) return;
      interval = setInterval(tick, 30000);
    };

    const sync = () => {
      if (document.hidden || !hasActiveSession) {
        stop();
        return;
      }
      setNow(new Date());
      start();
    };

    if (!document.hidden && hasActiveSession) start();
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearTimeout(id);
      stop();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [hasActiveSession]);

  useEffect(() => {
    let cancelled = false;
    let controller: AbortController | null = null;

    const load = async () => {
      controller?.abort();
      const next = new AbortController();
      controller = next;

      try {
        const timeZone =
          Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
        const response = await fetch(
          `/api/sessions/day?days=${WINDOW_DAYS}&tz=${encodeURIComponent(
            timeZone
          )}`,
          {
            signal: next.signal,
          }
        );
        if (!response.ok) return;
        const data = await response.json();
        if (!cancelled) {
          setSessions(data.sessions ?? []);
          setActive(data.active ?? null);
        }
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        // An empty timeline is a fine fallback for a failed fetch.
      } finally {
        if (!cancelled && controller === next) setLoading(false);
      }
    };

    const handleVisibility = () => {
      if (!document.hidden) load();
    };

    load();
    window.addEventListener("focus", load);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      cancelled = true;
      controller?.abort();
      window.removeEventListener("focus", load);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [reloadKey]);

  // The timer tells the calendar when a session starts or stops.
  useEffect(() => {
    const timers = new Set<number>();
    const bump = () => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        setReloadKey((key) => key + 1);
      }, 900);
      timers.add(id);
    };
    window.addEventListener("kraked:session-changed", bump);
    return () => {
      window.removeEventListener("kraked:session-changed", bump);
      timers.forEach((id) => window.clearTimeout(id));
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

  const daySessions = useMemo(() => {
    const list = activeKey ? [...(byDay.get(activeKey) ?? [])] : [];

    if (active && now && activeKey === dayKeyOf(new Date(active.startedAt))) {
      const startedAt = new Date(active.startedAt);
      list.push({
        id: "live",
        tag: active.tag,
        start: active.startedAt,
        end: now.toISOString(),
        seconds: Math.max(
          1,
          Math.floor((now.getTime() - startedAt.getTime()) / 1000)
        ),
        live: true,
      });
    }

    return list;
  }, [byDay, activeKey, active, now]);

  const placed = useMemo(() => placeSessions(daySessions), [daySessions]);
  const totalSeconds = daySessions.reduce((total, item) => total + item.seconds, 0);

  const dayIndex = activeKey
    ? days.findIndex((date) => dayKeyOf(date) === activeKey)
    : -1;
  const canGoBack = dayIndex > 0;
  const canGoForward = dayIndex >= 0 && dayIndex < days.length - 1;
  const isToday = activeKey !== null && activeKey === todayKey;
  const nowMin = now ? minutesOfDay(now) : null;

  const move = (delta: number) => {
    if (dayIndex < 0) return;
    const next = days[dayIndex + delta];
    if (!next) return;
    setSelectedDay(dayKeyOf(next));
    setSlot(null);
  };

  const weekSeconds = sessions.reduce((total, item) => total + item.seconds, 0);
  const hours = Array.from(
    { length: DAY_END / 60 - DAY_START / 60 + 1 },
    (_, i) => DAY_START / 60 + i
  );

  const dateLabel = activeDate
    ? activeDate.toLocaleDateString("en-US", {
        weekday: "short",
        month: "numeric",
        day: "numeric",
      })
    : "";

  const hoveredHour =
    hoverMin !== null ? Math.floor(hoverMin / 60) : null;

  const handleMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientY - rect.top) / rect.height;
    const minutes = DAY_START + ratio * SPAN;
    setHoverMin(Math.round(minutes / 15) * 15);
  };

  const startHere = () => {
    window.dispatchEvent(new CustomEvent("kraked:start-session"));
    setSlot(null);
  };

  const tooltipPosition = (() => {
    if (!tooltip) return null;
    const width = 240;
    const margin = 12;
    const left = Math.min(
      Math.max(margin, tooltip.rect.left + tooltip.rect.width / 2 - width / 2),
      window.innerWidth - width - margin
    );
    const above = tooltip.rect.top > 150;
    return {
      left,
      top: above ? tooltip.rect.top - 10 : tooltip.rect.bottom + 10,
      above,
      width,
    };
  })();

  return (
    <div className="card-surface flex h-full flex-col rounded-[28px] bg-card p-8 text-ink shadow-card dark:border dark:border-white/6 dark:shadow-none">
      <header>
        <div className="flex items-start justify-between gap-2">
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
            <div className="mt-1 flex items-center gap-2">
              <h2 className="truncate text-20 font-semibold text-ink">
                {loading ? "\u00a0" : view === "week" ? "Last 7 days" : dateLabel}
              </h2>
              {!isToday && view === "day" ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDay(todayKey);
                    setSlot(null);
                  }}
                  className="rounded-full bg-[color:var(--tint)] px-2.5 py-1 text-12 font-medium text-[color:var(--accent)] transition-colors duration-[var(--duration-ui)] hover:bg-[color:var(--track)] focus-visible:outline-none focus-visible:shadow-focus"
                >
                  Today
                </button>
              ) : null}
            </div>
          </div>

          {view === "day" ? (
            <div className="flex shrink-0 items-center">
              <button
                type="button"
                onClick={() => move(-1)}
                disabled={!canGoBack}
                aria-label="Previous day"
                className="inline-flex size-7 items-center justify-center rounded-full text-ink-3 transition-colors duration-[var(--duration-ui)] hover:bg-[color:var(--tint)] hover:text-ink focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => move(1)}
                disabled={!canGoForward}
                aria-label="Next day"
                className="inline-flex size-7 items-center justify-center rounded-full text-ink-3 transition-colors duration-[var(--duration-ui)] hover:bg-[color:var(--tint)] hover:text-ink focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="truncate text-12 text-ink-3">
            {loading
              ? "Loading sessions"
              : view === "week"
                ? `${formatDuration(weekSeconds)} across ${sessions.length} ${
                    sessions.length === 1 ? "session" : "sessions"
                  }`
                : `${formatDuration(totalSeconds)} tracked${
                    daySessions.length > 0
                      ? ` \u00b7 ${daySessions.length} sessions`
                      : ""
                  }`}
          </p>

          <div
            ref={viewTrackRef}
            className="segment-track relative inline-flex items-center gap-1 rounded-pill p-1 text-12"
          >
            <SlidingPill pill={viewPill} />
            <button
              type="button"
              data-active={view === "day"}
              aria-pressed={view === "day"}
              onClick={() => {
                setView("day");
                setSlot(null);
              }}
              className={`relative z-10 rounded-pill px-3 py-1 text-12 font-medium transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus ${cn(
                view === "day"
                  ? "text-white"
                  : "text-ink-2 hover:text-ink"
              )}`}
            >
              Day
            </button>
            <button
              type="button"
              data-active={view === "week"}
              aria-pressed={view === "week"}
              onClick={() => {
                setView("week");
                setSlot(null);
              }}
              className={`relative z-10 rounded-pill px-3 py-1 text-12 font-medium transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus ${cn(
                view === "week"
                  ? "text-white"
                  : "text-ink-2 hover:text-ink"
              )}`}
            >
              Week
            </button>
          </div>
        </div>
      </header>

      {loading ? (
        <div className="relative mt-6 flex flex-1 flex-col gap-5" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5, 6].map((row) => (
            <div key={row} className="flex items-start gap-3">
              <Skeleton className="h-2.5 w-8 rounded-pill" />
              <span className="h-px flex-1 bg-[color:var(--hairline)]" />
            </div>
          ))}
          <Skeleton className="absolute left-14 top-[16%] h-16 w-[55%] rounded-[10px] bg-[color:var(--skeleton-strong)]" />
          <Skeleton className="absolute left-14 top-[55%] h-10 w-[38%] rounded-[10px] bg-[color:var(--skeleton-strong)]" />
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
                  setView("day");
                  setSlot(null);
                }}
                className="flex items-center gap-3 border-b border-[color:var(--hairline)] py-2.5 text-left transition-colors duration-[var(--duration-ui)] last:border-b-0 hover:bg-[color:var(--tint)]/60 focus-visible:outline-none focus-visible:shadow-focus"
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
                <span className="relative h-5 min-w-0 flex-1 overflow-hidden rounded-[6px] bg-[color:var(--tint)]">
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
      ) : (
        <div className="relative mt-6 flex min-h-0 flex-1 flex-col">
          <div
            ref={timelineRef}
            role="presentation"
            className="relative min-h-[320px] flex-1 cursor-pointer select-none"
            onMouseMove={handleMove}
            onMouseLeave={() => setHoverMin(null)}
            onClick={() => setSlot(hoverMin)}
          >
            {hours.map((hour) => {
              const top = percentOf(hour * 60);
              const active = hoveredHour === hour;
              return (
                <div
                  key={hour}
                  aria-hidden="true"
                  className="absolute inset-x-0"
                  style={{ top: `${top}%` }}
                >
                  <span
                    className={cn(
                      "absolute left-0 w-10 -translate-y-1/2 text-right font-mono text-[10px] leading-none transition-transform duration-150 ease-out",
                      active ? "scale-[1.15] text-[color:var(--accent)]" : "text-ink-3"
                    )}
                  >
                    {formatHour(hour)}
                  </span>
                  <span className="absolute left-12 right-0 h-px bg-[color:var(--hairline)] opacity-70" />
                </div>
              );
            })}

            <div className="absolute inset-y-0 left-12 right-0">
              {hoverMin !== null && !slot ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 z-10"
                  style={{ top: `${percentOf(hoverMin)}%` }}
                >
                  <div
                    className="h-px w-full"
                    style={{
                      backgroundColor:
                        "color-mix(in oklab, var(--accent) 35%, transparent)",
                    }}
                  />
                </div>
              ) : null}

              {nowMin !== null && isToday ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 z-20"
                  style={{ top: `${percentOf(nowMin)}%` }}
                >
                  <div className="relative h-px bg-[#ff5a5f]">
                    <span className="absolute -left-[46px] -top-[9px] rounded-[6px] bg-[#ff5a5f] px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-white">
                      {clockFromMinutes(Math.round(nowMin))}
                    </span>
                    <span className="absolute -left-[3px] -top-[3px] size-1.5 rounded-full bg-[#ff5a5f]" />
                  </div>
                </div>
              ) : null}

              {placed.map((item) => {
                const live = item.session.live === true;
                const color = subjectColor(item.session.tag);
                const top = percentOf(item.startMin);
                const height =
                  ((Math.min(DAY_END, item.endMin) -
                    Math.max(DAY_START, item.startMin)) /
                    SPAN) *
                  100;
                const width = 100 / item.lanes;
                const showRange = height > 7;
                const showDuration = item.lanes < 3;

                return (
                  <button
                    key={item.session.id}
                    type="button"
                    onMouseEnter={(event) =>
                      setTooltip({
                        session: item.session,
                        rect: event.currentTarget.getBoundingClientRect(),
                      })
                    }
                    onMouseLeave={() => setTooltip(null)}
                    onFocus={(event) =>
                      setTooltip({
                        session: item.session,
                        rect: event.currentTarget.getBoundingClientRect(),
                      })
                    }
                    onBlur={() => setTooltip(null)}
                    onClick={(event) => event.stopPropagation()}
                    aria-label={`${item.session.tag}, ${formatClock(
                      item.session.start
                    )} to ${formatClock(item.session.end)}, ${formatDuration(
                      item.session.seconds
                    )}`}
                    className={cn(
                      "absolute origin-left overflow-hidden rounded-[10px] border-l-[3px] px-2 py-1 text-left transition-[transform,box-shadow] duration-150 ease-out hover:z-30 hover:scale-[1.03] hover:shadow-[0_12px_24px_-12px_rgba(6,40,100,0.45)] focus-visible:z-30 focus-visible:scale-[1.03] focus-visible:outline-none focus-visible:shadow-focus",
                      live && "border-l-transparent text-white"
                    )}
                    style={{
                      top: `${top}%`,
                      height: `${height}%`,
                      minHeight: 18,
                      left: `calc(${item.lane * width}% + 2px)`,
                      width: `calc(${width}% - 4px)`,
                      backgroundColor: live
                        ? undefined
                        : `color-mix(in oklab, ${color} var(--session-tint), transparent)`,
                      backgroundImage: live
                        ? "linear-gradient(90deg, #0e7ce0 0%, #00a3e0 100%)"
                        : undefined,
                      borderLeftColor: live ? "transparent" : color,
                    }}
                  >
                    <span className="flex items-baseline gap-2">
                      <span className="truncate text-[12px] font-semibold">
                        {item.session.tag}
                      </span>
                      {live ? (
                        <span className="inline-flex items-center gap-1 text-[9px] font-medium uppercase tracking-wide text-white/90">
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-[color:var(--mint)] animate-pulse motion-reduce:animate-none"
                          />
                          Live
                        </span>
                      ) : null}
                      {showDuration ? (
                        <span
                          className={cn(
                            "ml-auto shrink-0 text-[11px] font-medium tabular-nums",
                            live ? "text-white" : "text-ink-2"
                          )}
                        >
                          {formatDuration(item.session.seconds)}
                        </span>
                      ) : null}
                    </span>
                    {showRange ? (
                      <span
                        className={cn(
                          "mt-0.5 block truncate text-[10px]",
                          live ? "text-white/85" : "text-ink-2"
                        )}
                      >
                        {formatClock(item.session.start)} –{" "}
                        {formatClock(item.session.end)}
                      </span>
                    ) : null}
                  </button>
                );
              })}

              {slot !== null ? (
                <div
                  className="absolute left-0 z-40 w-[220px] rounded-[14px] border border-[color:var(--hairline)] bg-white/90 p-3 shadow-[0_18px_40px_-20px_rgba(6,40,100,0.45)] backdrop-blur-[12px] dark:border-white/10 dark:bg-[#0b2036]/90"
                  style={{ top: `${percentOf(slot)}%` }}
                  onClick={(event) => event.stopPropagation()}
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-3">
                    {clockFromMinutes(slot)}
                  </p>
                  <button
                    type="button"
                    onClick={startHere}
                    className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-pill bg-[color:var(--accent)] px-3 text-12 font-medium text-white transition-[filter] duration-[var(--duration-ui)] hover:brightness-110 focus-visible:outline-none focus-visible:shadow-focus"
                  >
                    Start a session here
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {tooltip && tooltipPosition
        ? createPortal(
            <div
              className="pointer-events-none fixed z-[60]"
              style={{
                left: tooltipPosition.left,
                top: tooltipPosition.top,
                width: tooltipPosition.width,
                transform: tooltipPosition.above ? "translateY(-100%)" : undefined,
              }}
            >
              <div className="tooltip-in relative rounded-[14px] border border-[color:var(--hairline)] bg-white/90 p-3 shadow-[0_18px_40px_-20px_rgba(6,40,100,0.45)] backdrop-blur-[12px] dark:border-white/10 dark:bg-[#0b2036]/90">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: subjectColor(tooltip.session.tag) }}
                  />
                  <span className="truncate text-12 font-semibold text-ink">
                    {tooltip.session.tag}
                  </span>
                  {tooltip.session.live ? (
                    <span className="ml-auto inline-flex items-center gap-1 text-[9px] font-medium uppercase tracking-wide text-ink-2">
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-[color:var(--mint)]"
                      />
                      Live
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-[11px] text-ink-2">
                  {formatClock(tooltip.session.start)} to{" "}
                  {formatClock(tooltip.session.end)}
                </p>
                <p className="mt-0.5 text-12 font-semibold text-ink">
                  {formatDuration(tooltip.session.seconds)}
                </p>
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-1/2 size-2.5 -translate-x-1/2 rotate-45 border-[color:var(--hairline)] bg-white/90 dark:border-white/10 dark:bg-[#0b2036]",
                    tooltipPosition.above
                      ? "-bottom-[5px] border-b border-r"
                      : "-top-[5px] border-l border-t"
                  )}
                />
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
