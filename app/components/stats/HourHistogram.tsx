"use client";

import {
  Bar,
  BarChart,
  Cell,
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
  formatHourRange,
} from "@/app/components/stats/format";

function HourTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: number;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="stats-tooltip rounded-[12px] border border-white/10 bg-[#08233d]/95 px-3 py-2 text-white shadow-[0_14px_36px_-14px_rgba(4,16,28,0.6)] backdrop-blur-md dark:border-black/10 dark:bg-white/95 dark:text-[#08233d]">
      <p className="text-12 font-semibold">{formatHourRange(label ?? 0)}</p>
      <p className="mt-0.5 text-[11px] opacity-80">
        {formatDuration(payload[0].value)} studied
      </p>
    </div>
  );
}

export function HourHistogram({ data }: { data: StatsPagePayload }) {
  const reduceMotion = useReducedMotion();
  const { motion } = useSettings();
  const animate = !reduceMotion && motion !== "reduced";
  const total = data.hours.reduce((sum, hour) => sum + hour.seconds, 0);
  const chartData = data.hours.map((hour) => ({
    ...hour,
    label: hour.hour,
  }));

  return (
    <StatsCard className="flex h-full min-w-0 flex-col" delay={540}>
      <SectionHeader title="Best time of day" right="Last 14 days" />

      <div className="stats-chart mt-4 h-[210px] w-full">
        {total === 0 ? (
          <div className="flex h-full items-center justify-center rounded-panel border border-dashed border-[color:var(--line)] bg-[color:var(--surface-2)]/40 text-12 text-ink-2">
            No hour data in the last 14 days
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              accessibilityLayer
              data={chartData}
              title="Study time by hour of day for the last 14 days"
              desc="Use the left and right arrow keys to read each hour."
              margin={{ top: 8, right: 4, left: -36, bottom: 0 }}
            >
              <defs>
                <linearGradient id="hour-peak" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#0b6bd0" />
                  <stop offset="100%" stopColor="var(--azure)" />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--ink-2)", fontSize: 10 }}
                interval={2}
                tickFormatter={(value: number) =>
                  `${value % 12 || 12}${value < 12 ? "a" : "p"}`
                }
                tickMargin={8}
              />
              <YAxis hide domain={[0, "dataMax"]} />
              <Tooltip
                content={<HourTooltip />}
                cursor={{ fill: "var(--surface-2)", opacity: 0.6 }}
              />
              <Bar
                dataKey="seconds"
                radius={[4, 4, 0, 0]}
                isAnimationActive={animate}
                animationDuration={500}
                animationEasing="ease-out"
              >
                {chartData.map((hour) => (
                  <Cell
                    key={hour.hour}
                    fill={
                      hour.hour === data.peakHour
                        ? "url(#hour-peak)"
                        : "var(--azure)"
                    }
                    fillOpacity={hour.hour === data.peakHour ? 1 : 0.8}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <p className="mt-2 text-12 text-ink-2">
        {data.peakHour === null ? (
          "No peak hour yet."
        ) : (
          <>
            Your peak hour{" "}
            <strong className="font-semibold text-ink">
              {formatHourRange(data.peakHour)}
            </strong>
          </>
        )}
      </p>

      <div className="sr-only"><table>
        <caption>Minutes by hour of day over the last 14 days</caption>
        <thead>
          <tr>
            <th>Hour</th>
            <th>Study time</th>
          </tr>
        </thead>
        <tbody>
          {data.hours
            .filter((hour) => hour.seconds > 0)
            .map((hour) => (
              <tr key={hour.hour}>
                <td>{formatHourRange(hour.hour)}</td>
                <td>{formatDuration(hour.seconds)}</td>
              </tr>
            ))}
        </tbody>
      </table></div>
    </StatsCard>
  );
}
