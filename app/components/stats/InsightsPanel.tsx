"use client";

import { CalendarDays, Clock3, TrendingUp } from "lucide-react";

import type { StatsPagePayload } from "@/app/lib/stats";
import { SectionHeader, StatsCard } from "@/app/components/stats/StatsCard";

const ICONS = {
  hour: Clock3,
  pace: TrendingUp,
  weekday: CalendarDays,
} as const;

const COLORS = {
  hour: "var(--azure)",
  pace: "var(--mint)",
  weekday: "var(--amber)",
} as const;

export function InsightsPanel({ data }: { data: StatsPagePayload }) {
  return (
    <StatsCard className="flex h-full flex-col" delay={720}>
      <SectionHeader title="Insights" />

      {data.insights.length === 0 ? (
        <div className="mt-4 flex flex-1 items-center rounded-[14px] border border-dashed border-[color:var(--line)] bg-[color:var(--surface-2)]/40 px-4 py-6 text-12 leading-5 text-ink-2">
          Keep studying. Insights unlock after seven active days in the last 90.
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-2">
          {data.insights.map((insight) => {
            const Icon = ICONS[insight.kind] ?? Clock3;
            const color = COLORS[insight.kind] ?? "var(--azure)";
            return (
              <div
                key={insight.kind}
                className="flex items-center gap-3 rounded-[14px] bg-[color:var(--surface-2)]/65 px-3 py-2.5"
              >
                <span
                  className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-white"
                  style={{ backgroundColor: color }}
                >
                  <Icon className="size-3.5" aria-hidden="true" />
                </span>
                <p className="text-12 font-medium leading-5 text-ink">
                  {insight.text}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </StatsCard>
  );
}
