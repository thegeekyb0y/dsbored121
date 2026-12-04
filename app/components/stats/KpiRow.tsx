"use client";

import { ArrowDownRight, ArrowUpRight, Flame } from "lucide-react";

import type { StatsKpi, StatsPagePayload } from "@/app/lib/stats";
import { AnimatedNumber } from "@/app/components/stats/AnimatedNumber";
import { Sparkline } from "@/app/components/stats/Sparkline";
import { StatsCard } from "@/app/components/stats/StatsCard";
import {
  formatDays,
  formatDuration,
  formatTrend,
} from "@/app/components/stats/format";
import { cn } from "@/lib/utils";

const CARD_COLORS = {
  today: "var(--azure)",
  week: "var(--sky)",
  range: "var(--mint)",
  streak: "var(--amber)",
} as const;

const COMPARISONS = {
  today: "yesterday",
  week: "last week",
  range: "",
  streak: "",
} as const;

function formatKpiDuration(seconds: number) {
  if (seconds >= 100 * 3600) return `${Math.round(seconds / 3600)}h`;
  return formatDuration(seconds);
}

function KpiCard({
  kpi,
  comparison,
  delay,
  color,
}: {
  kpi: StatsKpi;
  comparison: string;
  delay: number;
  color: string;
}) {
  const isStreak = kpi.key === "streak";
  const positive = (kpi.trend ?? 1) >= 0;
  const TrendIcon = positive ? ArrowUpRight : ArrowDownRight;

  return (
    <StatsCard
      delay={delay}
      className="group relative min-h-[144px] min-w-0 overflow-hidden p-4 hover:-translate-y-0.5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-12 font-medium text-ink-2">
          <span
            aria-hidden="true"
            className="size-2 rounded-full"
            style={{ backgroundColor: color }}
          />
          <span className="truncate">
            {isStreak ? (
              <>
                <span className="min-[380px]:hidden">Streak</span>
                <span className="hidden min-[380px]:inline">
                  Current streak
                </span>
              </>
            ) : (
              kpi.label
            )}
          </span>
        </div>
        {isStreak ? (
          <Flame
            aria-hidden="true"
            className="size-7 shrink-0 text-[color:var(--amber)] min-[380px]:size-9"
            strokeWidth={1.7}
          />
        ) : (
          <Sparkline
            values={kpi.sparkline}
            color={color}
            className="hidden h-9 w-[94px] shrink-0 min-[480px]:block"
          />
        )}
      </div>

      <div className="mt-4 flex min-w-0 items-baseline gap-1.5">
        <AnimatedNumber
          value={kpi.seconds}
          format={(value) => {
            if (isStreak) return String(Math.round(value));
            return formatKpiDuration(value);
          }}
          className="text-[clamp(24px,6.8vw,34px)] font-bold leading-none tracking-[-0.03em] text-ink"
        />
        {isStreak ? (
          <span className="text-12 font-medium text-ink-2">days</span>
        ) : null}
      </div>

      <p className="mt-3 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-12">
        {isStreak ? (
          <span className="text-ink-2">
            Best {formatDays(kpi.bestDays ?? 0)}
          </span>
        ) : kpi.trend === null ? (
          <>
            <span className="font-medium text-ink-2">N/A</span>
            <span className="text-ink-2">vs {comparison}</span>
          </>
        ) : (
          <>
            <span
              className={cn(
                "inline-flex items-center gap-0.5 font-semibold",
                positive
                  ? "text-[#0b7a5a] dark:text-[#3ddc97]"
                  : "text-[#b42318] dark:text-[#ff8a8a]"
              )}
            >
              <TrendIcon className="size-3.5" aria-hidden="true" />
              {formatTrend(kpi.trend)}
            </span>
            <span className="text-ink-2">vs {comparison}</span>
          </>
        )}
      </p>
    </StatsCard>
  );
}

export function KpiRow({ data }: { data: StatsPagePayload }) {
  const rangeComparison =
    data.range === "day"
      ? "yesterday"
      : data.range === "week"
        ? "last week"
        : data.range === "year"
          ? "last year"
          : data.previousShortLabel;

  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-5 min-[1200px]:grid-cols-4">
      <KpiCard
        kpi={data.kpis.today}
        comparison={COMPARISONS.today}
        color={CARD_COLORS.today}
        delay={0}
      />
      <KpiCard
        kpi={data.kpis.week}
        comparison={COMPARISONS.week}
        color={CARD_COLORS.week}
        delay={60}
      />
      <KpiCard
        kpi={data.kpis.range}
        comparison={rangeComparison}
        color={CARD_COLORS.range}
        delay={120}
      />
      <KpiCard
        kpi={data.kpis.streak}
        comparison={COMPARISONS.streak}
        color={CARD_COLORS.streak}
        delay={180}
      />
    </div>
  );
}
