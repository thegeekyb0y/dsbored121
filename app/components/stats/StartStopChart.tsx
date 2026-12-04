"use client";

import { useMemo } from "react";

import type { StatsPagePayload, StatsStartStopDay } from "@/app/lib/stats";
import { SectionHeader, StatsCard } from "@/app/components/stats/StatsCard";
import { StatsTooltip, useStatsTooltip } from "@/app/components/stats/StatsTooltip";
import {
  formatClock,
  formatDateKey,
  formatDuration,
  formatSpread,
} from "@/app/components/stats/format";

const START = 6 * 60;
const END = 26 * 60;
const WIDTH = 420;
const HEIGHT = 232;
const PAD = { left: 40, right: 12, top: 16, bottom: 28 };
const PLOT_W = WIDTH - PAD.left - PAD.right;
const PLOT_H = HEIGHT - PAD.top - PAD.bottom;

function yFor(minutes: number) {
  return PAD.top + ((minutes - START) / (END - START)) * PLOT_H;
}

function clampedY(minutes: number) {
  return Math.max(PAD.top, Math.min(PAD.top + PLOT_H, yFor(minutes)));
}

function pct(minutes: number) {
  return ((minutes - START) / (END - START)) * 100;
}

function tickLabel(minutes: number) {
  const hour = Math.round(minutes / 60) % 24;
  return `${hour % 12 || 12}${hour < 12 ? "a" : "p"}`;
}

function tooltipContent(day: StatsStartStopDay) {
  return (
    <span className="block">
      <span className="block text-12 font-semibold">
        {formatDateKey(day.date, "EEE, MMM d")}
      </span>
      <span className="mt-0.5 block text-[11px] opacity-80">
        {formatClock(day.startMinutes)} – {formatClock(day.endMinutes)}
      </span>
      <span className="block text-[11px] opacity-80">
        {formatDuration(day.seconds)}
      </span>
    </span>
  );
}

export function StartStopChart({ data }: { data: StatsPagePayload }) {
  const { tip, bind } = useStatsTooltip();
  const days = data.startStop.days;
  const hasData = days.some((day) => day.startMinutes !== null);
  const ticks = useMemo(
    () => [10 * 60, 14 * 60, 18 * 60, 22 * 60, 26 * 60],
    []
  );

  return (
    <StatsCard className="flex h-full min-w-0 flex-col" delay={480}>
      <SectionHeader title="When you start and stop" right="Last 14 days" />

      <div className="mt-4 min-h-[232px] w-full">
        {!hasData ? (
          <div className="flex h-[232px] items-center justify-center rounded-panel border border-dashed border-[color:var(--line)] bg-[color:var(--surface-2)]/40 text-12 text-ink-2">
            No daily start or stop data yet
          </div>
        ) : (
          <>
            <div className="min-[700px]:hidden">
              <div className="grid grid-cols-[46px_minmax(0,1fr)] gap-2 text-[10px] text-ink-2">
                <span />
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
                      className={`absolute top-0 ${
                        align === "left"
                          ? ""
                          : align === "right"
                            ? "-translate-x-full"
                            : "-translate-x-1/2"
                      }`}
                      style={{ left: `${pct(minutes)}%` }}
                    >
                      {label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-1 flex flex-col gap-1.5">
                {days.map((day) => {
                  const startMinutes = day.startMinutes;
                  const endMinutes = day.endMinutes;
                  const visible =
                    startMinutes !== null &&
                    endMinutes !== null &&
                    startMinutes < END &&
                    endMinutes > START;
                  const start =
                    startMinutes !== null
                      ? Math.max(START, startMinutes)
                      : START;
                  const end =
                    endMinutes !== null ? Math.min(END, endMinutes) : START;
                  const content = tooltipContent(day);
                  const label =
                    startMinutes !== null && endMinutes !== null
                      ? `${formatDateKey(
                          day.date,
                          "EEEE, MMM d"
                        )}: ${formatClock(startMinutes)} to ${formatClock(
                          endMinutes
                        )}, ${formatDuration(day.seconds)}`
                      : "";

                  return (
                    <div
                      key={day.date}
                      className="grid grid-cols-[46px_minmax(0,1fr)] items-center gap-2"
                    >
                      <span className="text-[10px] text-ink-2">
                        {formatDateKey(day.date, "EEE d")}
                      </span>
                      {startMinutes !== null && endMinutes !== null ? (
                        <button
                          type="button"
                          aria-label={label}
                          className="relative h-6 w-full rounded-[5px] bg-[color:var(--surface-2)]/45 focus-visible:outline-none focus-visible:shadow-focus"
                          {...bind(content)}
                        >
                          {visible ? (
                            <>
                              <span
                                className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-pill bg-[color:var(--azure)]"
                                style={{
                                  left: `${pct(start)}%`,
                                  width: `${Math.max(1.2, pct(end) - pct(start))}%`,
                                }}
                              />
                              <span
                                className="absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[color:var(--azure)]"
                                style={{ left: `${pct(start)}%` }}
                              />
                              <span
                                className="absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[color:var(--ink-2)]"
                                style={{ left: `${pct(end)}%` }}
                              />
                            </>
                          ) : null}
                        </button>
                      ) : (
                        <span
                          aria-hidden="true"
                          className="block h-6 w-full rounded-[5px] bg-[color:var(--surface-2)]/25"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="hidden min-[700px]:block">
          <svg
            role="group"
            aria-label="Start and stop times for the last 14 days"
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="h-auto w-full"
          >
            <defs>
              <linearGradient id="start-stop-bar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--azure)" stopOpacity="0.85" />
                <stop offset="100%" stopColor="var(--azure)" stopOpacity="1" />
              </linearGradient>
            </defs>

            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={PAD.left}
                  x2={WIDTH - PAD.right}
                  y1={yFor(tick)}
                  y2={yFor(tick)}
                  stroke="var(--line)"
                  strokeDasharray="2 5"
                />
                <text
                  x={PAD.left - 7}
                  y={yFor(tick) + 3}
                  textAnchor="end"
                  fill="var(--ink-2)"
                  fontSize="10"
                >
                  {tickLabel(tick)}
                </text>
              </g>
            ))}

            {data.startStop.averageStartMinutes !== null ? (
              <line
                x1={PAD.left}
                x2={WIDTH - PAD.right}
                y1={clampedY(data.startStop.averageStartMinutes)}
                y2={clampedY(data.startStop.averageStartMinutes)}
                stroke="var(--teal)"
                strokeDasharray="5 5"
                strokeWidth="1.4"
              />
            ) : null}
            {data.startStop.averageEndMinutes !== null ? (
              <line
                x1={PAD.left}
                x2={WIDTH - PAD.right}
                y1={clampedY(data.startStop.averageEndMinutes)}
                y2={clampedY(data.startStop.averageEndMinutes)}
                stroke="var(--ink-2)"
                strokeDasharray="5 5"
                strokeWidth="1.4"
              />
            ) : null}

            {days.map((day, index) => {
              if (day.startMinutes === null || day.endMinutes === null) {
                return null;
              }
              const x =
                PAD.left +
                ((index + 0.5) / days.length) * PLOT_W;
              if (day.startMinutes >= END || day.endMinutes <= START) {
                return null;
              }
              const yStart = yFor(Math.max(START, day.startMinutes));
              const yEnd = yFor(Math.min(END, day.endMinutes));
              const label = formatDateKey(day.date, "EEE, MMM d");
              const content = tooltipContent(day);
              const handlers = bind(content);

              return (
                <g
                  key={day.date}
                  tabIndex={0}
                  role="img"
                  aria-label={`${label}: ${formatClock(day.startMinutes)} to ${formatClock(day.endMinutes)}, ${formatDuration(day.seconds)}`}
                  className="cursor-pointer outline-none [&:focus-visible>line]:stroke-[6] focus-visible:[filter:drop-shadow(0_0_3px_var(--ink))]"
                  {...handlers}
                >
                  <line
                    x1={x}
                    x2={x}
                    y1={yStart}
                    y2={yEnd}
                    stroke="url(#start-stop-bar)"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <circle cx={x} cy={yStart} r="2.4" fill="var(--azure)" />
                  <circle cx={x} cy={yEnd} r="2.4" fill="var(--ink-2)" />
                  {index % 2 === 0 ? (
                    <text
                      x={x}
                      y={HEIGHT - 10}
                      textAnchor="middle"
                      fill="var(--ink-2)"
                      fontSize="9"
                    >
                      {formatDateKey(day.date, "d")}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </svg>
            </div>
          </>
        )}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[color:var(--line)] pt-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.1em] text-ink-2">
            Avg start
          </p>
          <p className="mt-1 text-14 font-semibold tabular-nums text-ink">
            {formatClock(data.startStop.averageStartMinutes)}
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-[0.1em] text-ink-2">
            Avg end
          </p>
          <p className="mt-1 text-14 font-semibold tabular-nums text-ink">
            {formatClock(data.startStop.averageEndMinutes)}
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-[0.1em] text-ink-2">
            Start spread
          </p>
          <p className="mt-1 text-14 font-semibold tabular-nums text-ink">
            {formatSpread(data.startStop.spreadMinutes)}
          </p>
        </div>
      </div>

      <div className="sr-only"><table>
        <caption>First start and last end for the last 14 days</caption>
        <thead>
          <tr>
            <th>Day</th>
            <th>First start</th>
            <th>Last end</th>
            <th>Duration</th>
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day.date}>
              <td>{day.date}</td>
              <td>{formatClock(day.startMinutes)}</td>
              <td>{formatClock(day.endMinutes)}</td>
              <td>{formatDuration(day.seconds)}</td>
            </tr>
          ))}
        </tbody>
      </table></div>

      <StatsTooltip tip={tip} />
    </StatsCard>
  );
}
