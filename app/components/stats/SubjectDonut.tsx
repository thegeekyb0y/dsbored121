"use client";

import { useMemo, useState } from "react";

import type { StatsPagePayload } from "@/app/lib/stats";
import { SectionHeader, StatsCard } from "@/app/components/stats/StatsCard";
import {
  formatDuration,
  formatTrend,
  trendClass,
} from "@/app/components/stats/format";
import { cn } from "@/lib/utils";

const CX = 50;
const CY = 50;
const INNER = 27;
const OUTER = 40;
const ACTIVE_OUTER = 41.5;
const GAP = 1.6;

function polar(radius: number, angle: number) {
  const radians = ((angle - 90) * Math.PI) / 180;
  return [CX + radius * Math.cos(radians), CY + radius * Math.sin(radians)];
}

function sectorPath(
  inner: number,
  outer: number,
  start: number,
  end: number
) {
  const [x1, y1] = polar(outer, start);
  const [x2, y2] = polar(outer, end);
  const [x3, y3] = polar(inner, end);
  const [x4, y4] = polar(inner, start);
  const large = end - start > 180 ? 1 : 0;
  return [
    `M${x1.toFixed(3)} ${y1.toFixed(3)}`,
    `A${outer} ${outer} 0 ${large} 1 ${x2.toFixed(3)} ${y2.toFixed(3)}`,
    `L${x3.toFixed(3)} ${y3.toFixed(3)}`,
    `A${inner} ${inner} 0 ${large} 0 ${x4.toFixed(3)} ${y4.toFixed(3)}`,
    "Z",
  ].join(" ");
}

export function SubjectDonut({ data }: { data: StatsPagePayload }) {
  const [active, setActive] = useState<number | null>(null);
  const total = useMemo(
    () => data.subjects.reduce((sum, subject) => sum + subject.seconds, 0),
    [data.subjects]
  );

  const slices = useMemo(() => {
    return data.subjects
      .reduce<{
        cursor: number;
        items: Array<
          StatsPagePayload["subjects"][number] & {
            index: number;
            start: number;
            end: number;
            mid: number;
          }
        >;
      }>(
        (acc, subject, index) => {
          const sweep = total > 0 ? (subject.seconds / total) * 360 : 0;
          const start = acc.cursor + GAP / 2;
          const end = acc.cursor + sweep - GAP / 2;
          const item = {
            ...subject,
            index,
            start,
            end: Math.max(start + 0.2, end),
            mid: start + (end - start) / 2,
          };
          return {
            cursor: acc.cursor + sweep,
            items: [...acc.items, item],
          };
        },
        { cursor: 0, items: [] }
      )
      .items;
  }, [data.subjects, total]);

  if (data.subjects.length === 0 || total === 0) {
    return (
      <StatsCard className="flex h-full min-h-[280px] flex-col" delay={420}>
        <SectionHeader title="Study subjects" right={data.periodLabel} />
        <div className="flex flex-1 items-center justify-center rounded-panel border border-dashed border-[color:var(--line)] bg-[color:var(--surface-2)]/40 text-12 text-ink-2">
          No subjects in this period yet
        </div>
      </StatsCard>
    );
  }

  return (
    <StatsCard className="flex h-full min-w-0 flex-col" delay={420}>
      <SectionHeader title="Study subjects" right={data.periodLabel} />

      <div className="mt-3 flex min-h-0 flex-1 flex-col items-center gap-4 min-[1200px]:flex-row">
        <div className="relative h-[230px] w-full max-w-[280px] shrink-0">
          <svg
            viewBox="0 0 100 100"
            role="img"
            aria-label={`Study subjects total ${formatDuration(total)}`}
            className="stats-donut size-full overflow-visible"
          >
            {slices.map((slice) => {
              const simulated = active === slice.index;
              const outer = simulated ? ACTIVE_OUTER : OUTER;
              const radians = ((slice.mid - 90) * Math.PI) / 180;
              const dx = simulated ? Math.cos(radians) * 3.8 : 0;
              const dy = simulated ? Math.sin(radians) * 3.8 : 0;
              return (
                <path
                  key={slice.key}
                  d={sectorPath(INNER, outer, slice.start, slice.end)}
                  fill={slice.color}
                  className="cursor-pointer transition-transform duration-200 ease-out focus-visible:outline-none"
                  style={{
                    transform: `translate(${dx}px, ${dy}px)`,
                    transformOrigin: "50px 50px",
                  }}
                  onPointerEnter={() => setActive(slice.index)}
                  onPointerLeave={() => setActive(null)}
                  onClick={() => setActive(slice.index)}
                />
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[26px] font-semibold leading-none tracking-[-0.03em] text-ink">
              {formatDuration(total)}
            </span>
            <span className="mt-1 text-[11px] text-ink-2">total</span>
          </div>
        </div>

        <div className="flex w-full min-w-0 flex-1 flex-col gap-1.5">
          {data.subjects.map((subject, index) => (
            <button
              key={subject.key}
              type="button"
              onMouseEnter={() => setActive(index)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-[10px] px-2 py-1.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:shadow-focus",
                active === index
                  ? "bg-[color:var(--surface-2)]"
                  : "hover:bg-[color:var(--surface-2)]/65"
              )}
            >
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: subject.color }}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-12 font-medium text-ink">
                  {subject.label}
                </span>
                <span className="block text-[10px] text-ink-2">
                  {formatDuration(subject.seconds)} ·{" "}
                  {(subject.share * 100).toFixed(0)}%
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span
                  className={cn(
                    "block text-[11px] font-semibold",
                    subject.change === null
                      ? "text-ink-2"
                      : trendClass(subject.change)
                  )}
                >
                  {subject.change === null ? "N/A" : formatTrend(subject.change)}
                </span>
                <span className="block text-[9px] text-ink-2">
                  vs {data.previousShortLabel}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="sr-only"><table>
        <caption>Study subjects for {data.periodLabel}</caption>
        <thead>
          <tr>
            <th>Subject</th>
            <th>Time</th>
            <th>Share</th>
            <th>Change</th>
          </tr>
        </thead>
        <tbody>
          {data.subjects.map((subject) => (
            <tr key={subject.key}>
              <td>{subject.label}</td>
              <td>{formatDuration(subject.seconds)}</td>
              <td>{(subject.share * 100).toFixed(0)}%</td>
              <td>
                {subject.change === null ? "N/A" : formatTrend(subject.change)}
              </td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </StatsCard>
  );
}
