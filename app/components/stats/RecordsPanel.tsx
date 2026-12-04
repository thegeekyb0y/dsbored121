"use client";

import type { StatsPagePayload } from "@/app/lib/stats";
import { SectionHeader, StatsCard } from "@/app/components/stats/StatsCard";
import {
  formatDateKey,
  formatDays,
  formatDuration,
} from "@/app/components/stats/format";

const ROWS = [
  { key: "longestSession", label: "Longest session", color: "var(--amber)" },
  { key: "bestDay", label: "Best day", color: "var(--azure)" },
  { key: "bestWeek", label: "Best week", color: "var(--cyan)" },
  { key: "longestStreak", label: "Longest streak", color: "var(--mint)" },
] as const;

export function RecordsPanel({ data }: { data: StatsPagePayload }) {
  const records = data.records;

  return (
    <StatsCard className="flex h-full flex-col" delay={660}>
      <SectionHeader title="Personal records" />

      <div className="mt-4 flex flex-col">
        {ROWS.map((row) => {
          let value = "—";
          let detail = "No data yet";

          if (row.key === "longestSession" && records.longestSession) {
            value = formatDuration(records.longestSession.seconds);
            detail = `${formatDateKey(records.longestSession.date, "MMM d")}${
              records.longestSession.subject
                ? `, ${records.longestSession.subject}`
                : ""
            }`;
          } else if (row.key === "bestDay" && records.bestDay) {
            value = formatDuration(records.bestDay.seconds);
            detail = formatDateKey(records.bestDay.date, "EEE, MMM d");
          } else if (row.key === "bestWeek" && records.bestWeek) {
            value = formatDuration(records.bestWeek.seconds);
            detail = `${formatDateKey(records.bestWeek.start, "MMM d")} to ${formatDateKey(
              records.bestWeek.end,
              "MMM d"
            )}`;
          } else if (row.key === "longestStreak" && records.longestStreak) {
            value = formatDays(records.longestStreak.days);
            detail = formatDateKey(records.longestStreak.start, "MMM yyyy");
          }

          return (
            <div
              key={row.key}
              className="flex items-center gap-3 border-b border-[color:var(--line)] py-3 last:border-b-0"
            >
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: row.color }}
              />
              <div className="min-w-0 flex-1">
                <p className="text-12 font-medium text-ink">{row.label}</p>
                <p className="truncate text-[10px] text-ink-2">{detail}</p>
              </div>
              <p className="shrink-0 text-14 font-semibold tabular-nums text-ink">
                {value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="sr-only"><table>
        <caption>Personal records</caption>
        <thead>
          <tr>
            <th>Record</th>
            <th>Value</th>
            <th>Detail</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => {
            let value = "—";
            let detail = "No data yet";
            if (row.key === "longestSession" && records.longestSession) {
              value = formatDuration(records.longestSession.seconds);
              detail = `${records.longestSession.date} ${records.longestSession.subject ?? ""}`;
            } else if (row.key === "bestDay" && records.bestDay) {
              value = formatDuration(records.bestDay.seconds);
              detail = records.bestDay.date;
            } else if (row.key === "bestWeek" && records.bestWeek) {
              value = formatDuration(records.bestWeek.seconds);
              detail = `${records.bestWeek.start} to ${records.bestWeek.end}`;
            } else if (row.key === "longestStreak" && records.longestStreak) {
              value = formatDays(records.longestStreak.days);
              detail = `${records.longestStreak.start} to ${records.longestStreak.end}`;
            }
            return (
              <tr key={row.key}>
                <td>{row.label}</td>
                <td>{value}</td>
                <td>{detail}</td>
              </tr>
            );
          })}
        </tbody>
      </table></div>
    </StatsCard>
  );
}
