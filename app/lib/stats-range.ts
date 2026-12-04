import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  format,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subMonths,
} from "date-fns";

export const STATS_RANGES = ["day", "week", "month", "year"] as const;
export type StatsRange = (typeof STATS_RANGES)[number];

export const RANGE_LABEL: Record<StatsRange, string> = {
  day: "Day",
  week: "Week",
  month: "Month",
  year: "Year",
};

export function isStatsRange(value: string | null): value is StatsRange {
  return value === "day" || value === "week" || value === "month" || value === "year";
}

/** Calendar date used in the URL for a range. */
export function anchorKey(range: StatsRange, date: Date): string {
  if (range === "month") return format(date, "yyyy-MM");
  if (range === "year") return format(date, "yyyy");
  return format(date, "yyyy-MM-dd");
}

export function currentAnchor(range: StatsRange, now = new Date()): string {
  return anchorKey(range, now);
}

/** The month view opens on the last completed month, like the reference. */
export function defaultAnchor(range: StatsRange, now = new Date()): string {
  if (range === "month") return anchorKey("month", subMonths(now, 1));
  return currentAnchor(range, now);
}

export function parseAnchorDate(
  range: StatsRange,
  raw: string | null | undefined
): Date | null {
  if (!raw) return null;

  if (range === "month") {
    const match = /^(\d{4})-(\d{2})$/.exec(raw);
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    if (month < 1 || month > 12) return null;
    return new Date(year, month - 1, 1);
  }

  if (range === "year") {
    const match = /^(\d{4})$/.exec(raw);
    if (!match) return null;
    return new Date(Number(match[1]), 0, 1);
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function normalizeAnchor(
  range: StatsRange,
  raw: string | null | undefined,
  now = new Date()
): string {
  const parsed = parseAnchorDate(range, raw);
  return anchorKey(range, parsed ?? now);
}

/** Start of the period, in the local calendar used by the URL. */
export function periodStart(
  range: StatsRange,
  anchor: Date
): Date {
  if (range === "week") return startOfWeek(anchor, { weekStartsOn: 1 });
  if (range === "month") return startOfMonth(anchor);
  if (range === "year") return startOfYear(anchor);
  return new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
}

/** Exclusive end of the period. */
export function periodEnd(range: StatsRange, anchor: Date): Date {
  const start = periodStart(range, anchor);
  if (range === "day") return addDays(start, 1);
  if (range === "week") return addWeeks(start, 1);
  if (range === "month") return addMonths(start, 1);
  return addYears(start, 1);
}

export function formatPeriodLabel(range: StatsRange, anchor: Date): string {
  if (range === "day") return format(anchor, "MMM d, yyyy");
  if (range === "month") return format(anchor, "MMMM yyyy");
  if (range === "year") return format(anchor, "yyyy");

  const start = periodStart(range, anchor);
  const end = addDays(start, 6);
  if (start.getFullYear() !== end.getFullYear()) {
    return `${format(start, "MMM d, yyyy")} – ${format(end, "MMM d, yyyy")}`;
  }
  if (start.getMonth() !== end.getMonth()) {
    return `${format(start, "MMM d")} – ${format(end, "MMM d, yyyy")}`;
  }
  return `${format(start, "MMM d")} – ${format(end, "d, yyyy")}`;
}

/** Compact label used by the third KPI card. */
export function formatKpiRangeLabel(
  range: StatsRange,
  anchor: Date,
  now = new Date()
): string {
  if (range === "month") return format(anchor, "MMMM");
  if (range === "year") return format(anchor, "yyyy");
  if (range === "day") return format(anchor, "MMM d");

  const start = periodStart(range, anchor);
  const currentStart = periodStart("week", now);
  if (start.getTime() === currentStart.getTime()) return "This week";
  const end = addDays(start, 6);
  if (start.getMonth() === end.getMonth()) {
    return `${format(start, "MMM d")}–${format(end, "d")}`;
  }
  return `${format(start, "MMM d")} – ${format(end, "MMM d")}`;
}

export function shiftAnchor(
  range: StatsRange,
  raw: string,
  amount: number
): string {
  const parsed = parseAnchorDate(range, raw) ?? new Date();
  const start = periodStart(range, parsed);
  if (range === "day") return anchorKey(range, addDays(start, amount));
  if (range === "week") return anchorKey(range, addWeeks(start, amount));
  if (range === "month") return anchorKey(range, addMonths(start, amount));
  return anchorKey(range, addYears(start, amount));
}

export function canStepForward(
  range: StatsRange,
  anchor: string,
  now = new Date()
): boolean {
  const parsed = parseAnchorDate(range, anchor) ?? now;
  return (
    periodStart(range, parsed).getTime() <
    periodStart(range, now).getTime()
  );
}

export function rangeNoun(range: StatsRange): string {
  if (range === "day") return "day";
  if (range === "week") return "week";
  if (range === "month") return "month";
  return "year";
}
