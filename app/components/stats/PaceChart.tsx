"use client";

import { useMemo } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useReducedMotion } from "motion/react";

import type { StatsPagePayload } from "@/app/lib/stats";
import { useSettings } from "@/app/lib/settings-context";
import { SectionHeader, StatsCard } from "@/app/components/stats/StatsCard";
import {
  formatDuration,
  formatTrend,
  trendClass,
} from "@/app/components/stats/format";
import { cn } from "@/lib/utils";

function PaceTooltip({
  active,
  payload,
  label,
  range,
}: {
  active?: boolean;
  payload?: Array<{ payload: { current: number; previous: number } }>;
  label?: string;
  range: StatsPagePayload["range"];
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  const difference = point.current - point.previous;
  return (
    <div className="stats-tooltip rounded-[12px] border border-white/10 bg-[#08233d]/95 px-3 py-2 text-white shadow-[0_14px_36px_-14px_rgba(4,16,28,0.6)] backdrop-blur-md dark:border-black/10 dark:bg-white/95 dark:text-[#08233d]">
      <p className="text-12 font-semibold">
        {range === "month" ? `Day ${label}` : label}
      </p>
      <p className="mt-1 text-[11px] opacity-80">
        Current {formatDuration(point.current)} · Previous{" "}
        {formatDuration(point.previous)}
      </p>
      <p className="mt-0.5 text-[11px] font-medium">
        {difference >= 0 ? "+" : "−"}
        {formatDuration(Math.abs(difference))}{" "}
        {difference >= 0 ? "ahead" : "behind"}
      </p>
    </div>
  );
}

export function PaceChart({ data }: { data: StatsPagePayload }) {
  const reduceMotion = useReducedMotion();
  const { motion } = useSettings();
  const animate = !reduceMotion && motion !== "reduced";
  const pace = data.pace;
  const empty = pace.totalCurrent === 0 && pace.totalPrevious === 0;
  const difference = pace.differenceSeconds;
  const comparisonPhrase =
    data.range === "month"
      ? "last month"
      : data.range === "week"
        ? "last week"
        : data.range === "year"
          ? "last year"
          : "the previous day";

  const { ticks, domainMax } = useMemo(() => {
    const maxSeconds = pace.points.reduce(
      (max, point) => Math.max(max, point.current, point.previous),
      0
    );
    const maxHours = Math.max(1, Math.ceil(maxSeconds / 3600));
    const stepHours = Math.max(1, Math.ceil(maxHours / 4));
    let topHours = Math.ceil(maxHours / stepHours) * stepHours;
    if (topHours === maxHours) topHours += stepHours;

    const nextTicks: number[] = [];
    for (let hour = 0; hour <= topHours; hour += stepHours) {
      nextTicks.push(hour * 3600);
    }
    return { ticks: nextTicks, domainMax: topHours * 3600 };
  }, [pace.points]);

  return (
    <StatsCard className="flex h-full min-w-0 flex-col" delay={300}>
      <SectionHeader
        title={pace.title}
        right={
          <span className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-0.5 w-5 rounded-full bg-[color:var(--azure)]"
              />
              <span className="text-[11px]">{pace.currentLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-0.5 w-5 rounded-full border-t border-dashed border-ink-2"
              />
              <span className="text-[11px]">{pace.previousLabel}</span>
            </span>
            <span className="hidden text-[11px] text-ink-2 sm:inline">
              cumulative
            </span>
          </span>
        }
      />

      <div className="stats-chart relative mt-4 min-h-[250px] w-full flex-1 max-[700px]:min-h-[200px]">
        {empty ? (
          <div className="flex h-full items-center justify-center rounded-panel border border-dashed border-[color:var(--line)] bg-[color:var(--surface-2)]/40 text-12 text-ink-2">
            No sessions in this period yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              accessibilityLayer
              data={pace.points}
              title={`Cumulative study time for ${data.periodLabel}`}
              desc={`Compared with ${pace.previousLabel}. Use the left and right arrow keys to read each point.`}
              margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="pace-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--azure)" stopOpacity={0.34} />
                  <stop offset="100%" stopColor="var(--azure)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                stroke="var(--line)"
                strokeDasharray="2 5"
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--ink-2)", fontSize: 11 }}
                minTickGap={26}
                tickMargin={10}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--ink-2)", fontSize: 11 }}
                ticks={ticks}
                domain={[0, domainMax]}
                tickFormatter={(value: number) => `${value / 3600}h`}
                width={46}
              />
              <Tooltip
                content={<PaceTooltip range={data.range} />}
                cursor={{
                  stroke: "var(--ink-2)",
                  strokeDasharray: "3 4",
                  strokeWidth: 1,
                }}
              />
              <Area
                type="monotone"
                dataKey="current"
                stroke="var(--azure)"
                strokeWidth={2.4}
                fill="url(#pace-area)"
                dot={false}
                activeDot={{ r: 4, fill: "var(--azure)", stroke: "var(--card)", strokeWidth: 2 }}
                isAnimationActive={animate}
                animationDuration={500}
                animationEasing="ease-out"
              />
              <Line
                type="monotone"
                dataKey="previous"
                stroke="var(--ink-2)"
                strokeWidth={1.5}
                strokeDasharray="5 6"
                dot={false}
                activeDot={{ r: 3, fill: "var(--ink-2)", stroke: "var(--card)", strokeWidth: 1.5 }}
                isAnimationActive={animate}
                animationDuration={500}
                animationEasing="ease-out"
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-pill bg-[color:var(--surface-2)] px-3.5 py-2.5 text-12">
        <span className="text-ink-2">
          {pace.totalPrevious === 0 ? (
            "No previous data to compare."
          ) : (
            <>
              You studied{" "}
              <strong className="font-semibold text-ink">
                {formatDuration(Math.abs(difference))}
              </strong>{" "}
              {difference >= 0 ? "more" : "less"} than {comparisonPhrase}
            </>
          )}
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1 font-semibold",
            trendClass(pace.trend)
          )}
        >
          {pace.trend === null ? "N/A" : `${formatTrend(pace.trend)}`}
        </span>
      </div>

      <div className="sr-only"><table>
        <caption>{pace.title}</caption>
        <thead>
          <tr>
            <th>Period</th>
            <th>Current</th>
            <th>Previous</th>
          </tr>
        </thead>
        <tbody>
          {pace.points.map((point) => (
            <tr key={point.label}>
              <td>{point.label}</td>
              <td>{formatDuration(point.current)}</td>
              <td>{formatDuration(point.previous)}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </StatsCard>
  );
}
