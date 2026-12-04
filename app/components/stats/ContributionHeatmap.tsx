"use client";

import {
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";

import type { StatsContribution, StatsContributionDay } from "@/app/lib/stats";
import { SectionHeader, StatsCard } from "@/app/components/stats/StatsCard";
import { StatsTooltip, useStatsTooltip } from "@/app/components/stats/StatsTooltip";
import {
  formatDateKey,
  formatDuration,
} from "@/app/components/stats/format";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

function levelFor(seconds: number, thresholds: StatsContribution["thresholds"]) {
  if (seconds <= 0) return 0;
  if (seconds <= thresholds[0]) return 1;
  if (seconds <= thresholds[1]) return 2;
  if (seconds <= thresholds[2]) return 3;
  if (seconds <= thresholds[3]) return 4;
  return 5;
}

function tooltipContent(day: StatsContributionDay) {
  return (
    <span className="block">
      <span className="block text-12 font-semibold">
        {formatDateKey(day.date, "EEE, MMM d")}
      </span>
      <span className="mt-0.5 block text-12 opacity-80">
        {formatDuration(day.seconds)} · {day.sessions}{" "}
        {day.sessions === 1 ? "session" : "sessions"}
      </span>
    </span>
  );
}

export function ContributionHeatmap({
  contribution,
}: {
  contribution: StatsContribution;
}) {
  const { tip, bind } = useStatsTooltip();
  const isYear = contribution.mode === "year";
  const first = contribution.days[0];
  const offset = useMemo(() => {
    if (!first) return 0;
    const date = new Date(`${first.date}T12:00:00`);
    return (date.getDay() + 6) % 7;
  }, [first]);

  const cells = useMemo(() => {
    const list: (StatsContributionDay | null)[] = [
      ...Array.from({ length: offset }, () => null),
      ...contribution.days,
    ];
    while (list.length % 7 !== 0) list.push(null);
    return list;
  }, [contribution.days, offset]);

  const weeks = Math.max(1, Math.ceil(cells.length / 7));
  const monthLabels = useMemo(() => {
    if (!isYear || !first) return [];
    const year = first.date.slice(0, 4);
    const labels: Array<{ label: string; column: number }> = [];

    for (let month = 1; month <= 12; month += 1) {
      const key = `${year}-${String(month).padStart(2, "0")}-01`;
      const dayIndex = contribution.days.findIndex((day) => day.date === key);
      if (dayIndex < 0) continue;
      const column = Math.floor((offset + dayIndex) / 7);
      if (
        labels.length > 0 &&
        column - labels[labels.length - 1].column < 4
      ) {
        continue;
      }
      labels.push({ label: formatDateKey(key, "MMM"), column });
    }
    return labels;
  }, [contribution.days, first, isYear, offset]);

  const firstFocusable = cells.findIndex((cell) => cell !== null);
  const [focused, setFocused] = useState(firstFocusable >= 0 ? firstFocusable : 0);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const focusCell = (target: number, direction: number) => {
    let next = target;
    while (next >= 0 && next < cells.length && cells[next] === null) {
      next += direction;
    }
    if (next < 0 || next >= cells.length) return;
    refs.current[next]?.focus();
    setFocused(next);
  };

  const onKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const monthDeltas: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    const yearDeltas: Record<string, number> = {
      ArrowLeft: -7,
      ArrowRight: 7,
      ArrowUp: -1,
      ArrowDown: 1,
    };
    const deltas = isYear ? yearDeltas : monthDeltas;
    const delta = deltas[event.key];
    if (!delta) return;
    event.preventDefault();
    focusCell(index + delta, Math.sign(delta));
  };

  return (
    <StatsCard className="flex h-full flex-col" delay={240}>
      <SectionHeader title="Contribution" right={contribution.label} />

      {isYear ? (
        <div className="mt-5 w-full min-w-0 overflow-x-auto pb-2 [scrollbar-width:thin]">
          <div className="min-w-[582px]">
            <div className="relative mb-1 h-3">
              {monthLabels.map(({ label, column }) => (
                <span
                  key={label}
                  className="absolute top-0 text-[9px] text-ink-2"
                  style={{ left: `${(column / weeks) * 100}%` }}
                >
                  {label}
                </span>
              ))}
            </div>
            <div className="grid w-full auto-cols-fr grid-flow-col grid-rows-7 gap-px">
              {cells.map((cell, index) =>
                cell ? (
                  <button
                    key={cell.date}
                    ref={(element) => {
                      refs.current[index] = element;
                    }}
                    type="button"
                    tabIndex={focused === index ? 0 : -1}
                    aria-label={`${formatDateKey(cell.date, "EEEE, MMMM d")}: ${formatDuration(cell.seconds)}, ${cell.sessions} sessions`}
                    className={cn(
                      "stats-cell-in h-2.5 min-w-2.5 rounded-[2px] ring-1 ring-inset ring-[color:var(--track)] transition-[scale,background-color] duration-150 hover:scale-125 focus-visible:outline-none focus-visible:shadow-focus dark:ring-white/6",
                      `stats-heat-${levelFor(cell.seconds, contribution.thresholds)}`
                    )}
                    style={{ "--cell-delay": `${Math.min(index * 3, 240)}ms` } as CSSProperties}
                    {...bind(tooltipContent(cell))}
                    onFocus={(event) => {
                      setFocused(index);
                      bind(tooltipContent(cell)).onFocus(event);
                    }}
                    onKeyDown={(event) => onKeyDown(event, index)}
                  />
                ) : (
                  <span
                    key={`blank-${index}`}
                    className="h-2.5 min-w-2.5 rounded-[2px]"
                  />
                )
              )}
            </div>
            <div className="mt-3 flex items-center justify-between text-11 text-ink-2">
              <span>Less</span>
              <span className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((level) => (
                  <span
                    key={level}
                    aria-hidden="true"
                    className={cn("size-3 rounded-[3px]", `stats-heat-${level}`)}
                  />
                ))}
              </span>
              <span>More</span>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2">
            {WEEKDAYS.map((day, index) => (
              <span
                key={`${day}-${index}`}
                className="pb-1 text-center text-[10px] font-medium text-ink-2"
              >
                {day}
              </span>
            ))}
            {cells.map((cell, index) =>
              cell ? (
                <button
                  key={cell.date}
                  ref={(element) => {
                    refs.current[index] = element;
                  }}
                  type="button"
                  tabIndex={focused === index ? 0 : -1}
                  aria-label={`${formatDateKey(cell.date, "EEEE, MMMM d")}: ${formatDuration(cell.seconds)}, ${cell.sessions} sessions`}
                  className={cn(
                    "stats-cell-in flex aspect-[1.7/1] min-h-[38px] items-center justify-center rounded-[10px] text-12 font-medium transition-[scale,background-color] duration-150 hover:-translate-y-0.5 hover:scale-[1.08] focus-visible:outline-none focus-visible:shadow-focus sm:min-h-[46px] sm:rounded-[12px]",
                    `stats-heat-${levelFor(cell.seconds, contribution.thresholds)}`
                  )}
                  style={{ "--cell-delay": `${Math.min(index * 10, 300)}ms` } as CSSProperties}
                  {...bind(tooltipContent(cell))}
                  onFocus={(event) => {
                    setFocused(index);
                    bind(tooltipContent(cell)).onFocus(event);
                  }}
                  onKeyDown={(event) => onKeyDown(event, index)}
                >
                  <span className="text-[10px] min-[400px]:text-12">
                    {formatDateKey(cell.date, "d")}
                  </span>
                </button>
              ) : (
                <span key={`blank-${index}`} className="min-h-[38px] sm:min-h-[46px]" />
              )
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-11 text-ink-2">
            <span>Less</span>
            <span className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((level) => (
                <span
                  key={level}
                  aria-hidden="true"
                  className={cn(
                    "size-3 rounded-[3px]",
                    `stats-heat-${level}`
                  )}
                />
              ))}
            </span>
            <span>More</span>
          </div>
        </>
      )}

      <p className="mt-5 text-12 text-ink-2">
        {contribution.activeDays} active{" "}
        {contribution.activeDays === 1 ? "day" : "days"} · avg{" "}
        {formatDuration(contribution.averageSeconds)} a day
      </p>

      <div className="sr-only"><table>
        <caption>{contribution.label} study contribution</caption>
        <thead>
          <tr>
            <th>Date</th>
            <th>Study time</th>
          </tr>
        </thead>
        <tbody>
          {contribution.days
            .filter((day) => day.seconds > 0)
            .map((day) => (
              <tr key={day.date}>
                <td>{day.date}</td>
                <td>{formatDuration(day.seconds)}</td>
              </tr>
            ))}
        </tbody>
      </table></div>

      <StatsTooltip tip={tip} />
    </StatsCard>
  );
}
