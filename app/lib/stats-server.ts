import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  differenceInCalendarDays,
  format,
  getDay,
  startOfMonth,
  startOfWeek,
  startOfYear,
} from "date-fns";

import prisma from "@/app/lib/prisma";
import {
  NO_SUBJECT_COLOR,
  NO_SUBJECT_LABEL,
  subjectColor,
} from "@/lib/subject-colors";

import type {
  StatsBestWeek,
  StatsContribution,
  StatsHourPoint,
  StatsInsight,
  StatsKpi,
  StatsLongestStreak,
  StatsPagePayload,
  StatsPace,
  StatsPacePoint,
  StatsRecordValue,
  StatsRecords,
  StatsSessionBlock,
  StatsStartStop,
  StatsStartStopDay,
  StatsStreak,
  StatsStreakDay,
  StatsSubject,
} from "@/app/lib/stats";
import {
  formatKpiRangeLabel,
  formatPeriodLabel,
  parseAnchorDate,
  periodEnd,
  periodStart,
  rangeNoun,
  type StatsRange,
} from "@/app/lib/stats-range";

const MINUTE = 60_000;
const DAY_MINUTES = 24 * 60;

type ZonedParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string) {
  let formatter = formatterCache.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    formatterCache.set(timeZone, formatter);
  }
  return formatter;
}

function zonedParts(date: Date, timeZone: string): ZonedParts {
  const parts = formatterFor(timeZone).formatToParts(date);
  const lookup = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value])
  );

  return {
    year: Number(lookup.year),
    month: Number(lookup.month),
    day: Number(lookup.day),
    hour: Number(lookup.hour),
    minute: Number(lookup.minute),
    second: Number(lookup.second),
  };
}

function offsetMinutes(date: Date, timeZone: string) {
  const parts = zonedParts(date, timeZone);
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second
  );
  return (asUtc - date.getTime()) / MINUTE;
}

/** UTC instant for local midnight of a YYYY-MM-DD key. */
function zonedStartOfDay(key: string, timeZone: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  const utc = Date.UTC(year, month - 1, day);
  let instant = utc;

  // Two passes handle DST offsets without a timezone library.
  for (let index = 0; index < 3; index += 1) {
    const next = utc - offsetMinutes(new Date(instant), timeZone) * MINUTE;
    if (next === instant) break;
    instant = next;
  }

  return new Date(instant);
}

function dateKeyInTz(date: Date, timeZone: string): string {
  const parts = zonedParts(date, timeZone);
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(
    parts.day
  ).padStart(2, "0")}`;
}

function parseKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function addDaysKey(key: string, amount: number): string {
  return format(addDays(parseKey(key), amount), "yyyy-MM-dd");
}

function dayKeysBetween(startKey: string, endKeyExclusive: string): string[] {
  const keys: string[] = [];
  let cursor = startKey;
  for (let index = 0; index < 3700; index += 1) {
    if (cursor >= endKeyExclusive) break;
    keys.push(cursor);
    cursor = addDaysKey(cursor, 1);
  }
  return keys;
}


function formatHourRange(hour: number) {
  const start = hour % 12 || 12;
  const end = (hour + 1) % 12 || 12;
  const startSuffix = hour < 12 ? "AM" : "PM";
  const endSuffix = hour + 1 < 12 || hour + 1 === 24 ? "AM" : "PM";
  return `${start} ${startSuffix} to ${end} ${endSuffix}`;
}

function trend(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return ((current - previous) / previous) * 100;
}

function quantile(values: number[], ratio: number) {
  if (values.length === 0) return 0;
  const index = (values.length - 1) * ratio;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  if (lower === upper) return values[lower];
  return values[lower] + (values[upper] - values[lower]) * (index - lower);
}

function contributionThresholds(values: number[]): [number, number, number, number] {
  const active = values.filter((value) => value > 0).sort((a, b) => a - b);
  if (active.length === 0) return [0, 0, 0, 0];
  if (active.length < 5) {
    const max = active[active.length - 1];
    return [max * 0.2, max * 0.4, max * 0.6, max * 0.8] as const as [
      number,
      number,
      number,
      number,
    ];
  }
  return [
    quantile(active, 0.2),
    quantile(active, 0.4),
    quantile(active, 0.6),
    quantile(active, 0.8),
  ] as [number, number, number, number];
}

function buckets7(values: number[]): number[] {
  if (values.length === 0) return Array(7).fill(0);
  const result: number[] = [];
  for (let bucket = 0; bucket < 7; bucket += 1) {
    const start = Math.floor((bucket * values.length) / 7);
    const end = Math.floor(((bucket + 1) * values.length) / 7);
    let sum = 0;
    for (let index = start; index < end; index += 1) sum += values[index];
    result.push(sum);
  }
  return result;
}

function normaliseSubject(tag: string) {
  const value = (tag ?? "").trim();
  if (
    !value ||
    value.toLowerCase() === NO_SUBJECT_LABEL.toLowerCase()
  ) {
    return "";
  }
  return value;
}

function subjectLabel(key: string) {
  return key || "No subject";
}

function subjectSwatch(key: string) {
  return key ? subjectColor(key) : NO_SUBJECT_COLOR;
}

function formatMonthLabel(date: Date) {
  return format(date, "MMMM yyyy");
}

interface RangeBounds {
  startKey: string;
  endKeyExclusive: string;
  lastDayKey: string;
  start: Date;
  end: Date;
  current: boolean;
}

function boundsFor(
  range: StatsRange,
  anchor: Date,
  timeZone: string,
  now: Date
): RangeBounds {
  const localStart = periodStart(range, anchor);
  const localEnd = periodEnd(range, anchor);
  const startKey = format(localStart, "yyyy-MM-dd");
  const endKeyExclusive = format(localEnd, "yyyy-MM-dd");
  const start = zonedStartOfDay(startKey, timeZone);
  const end = zonedStartOfDay(endKeyExclusive, timeZone);
  const current = now.getTime() >= start.getTime() && now.getTime() < end.getTime();
  const future = now.getTime() < start.getTime();

  const lastDayKey = future
    ? addDaysKey(startKey, -1)
    : current
      ? dateKeyInTz(now, timeZone)
      : addDaysKey(endKeyExclusive, -1);

  return {
    startKey,
    endKeyExclusive,
    lastDayKey,
    start,
    end,
    current,
  };
}

interface SessionInfo {
  id: string;
  seconds: number;
  end: Date;
  start: Date;
  endKey: string;
  startKey: string;
  startMinutes: number;
  endMinutes: number;
  subjectKey: string;
  subjectLabel: string;
  color: string;
}

/**
 * The week strips and the start/stop chart run from 6 AM to 2 AM, so a
 * session that starts just after midnight belongs to the previous day's
 * strip. Minutes past midnight are represented as 24:00+.
 */
function displayDayFor(session: SessionInfo) {
  if (session.startMinutes < 2 * 60) {
    return {
      key: addDaysKey(session.startKey, -1),
      startMinutes: session.startMinutes + DAY_MINUTES,
      endMinutes: session.endMinutes + DAY_MINUTES,
    };
  }

  return {
    key: session.startKey,
    startMinutes: session.startMinutes,
    endMinutes: session.endMinutes,
  };
}

interface RangeTotals {
  seconds: number;
  sessions: number;
}

function sumRange(sessions: SessionInfo[], start: Date, end: Date): RangeTotals {
  let seconds = 0;
  let count = 0;
  for (const session of sessions) {
    const time = session.end.getTime();
    if (time >= start.getTime() && time < end.getTime()) {
      seconds += session.seconds;
      count += 1;
    }
  }
  return { seconds, sessions: count };
}

function dailyMap(sessions: SessionInfo[]) {
  const map = new Map<string, number>();
  for (const session of sessions) {
    map.set(session.endKey, (map.get(session.endKey) ?? 0) + session.seconds);
  }
  return map;
}

function dailyCountMap(sessions: SessionInfo[]) {
  const map = new Map<string, number>();
  for (const session of sessions) {
    map.set(session.endKey, (map.get(session.endKey) ?? 0) + 1);
  }
  return map;
}

function sessionsInKeys(sessions: SessionInfo[], keys: Set<string>) {
  return sessions.filter((session) => keys.has(session.endKey));
}

function dailyValues(map: Map<string, number>, keys: string[]) {
  return keys.map((key) => map.get(key) ?? 0);
}

function previousBounds(
  range: StatsRange,
  anchor: Date,
  timeZone: string,
  bounds: RangeBounds
): {
  start: Date;
  end: Date;
  startKey: string;
  endKeyExclusive: string;
  label: string;
  shortLabel: string;
} {
  const localStart = periodStart(range, anchor);
  const localEnd = periodEnd(range, anchor);
  const isCurrent = bounds.current;
  const elapsedDays = isCurrent
    ? Math.max(
        1,
        differenceInCalendarDays(
          parseKey(bounds.lastDayKey),
          parseKey(bounds.startKey)
        ) + 1
      )
    : differenceInCalendarDays(localEnd, localStart);

  let previousLocalStart: Date;
  if (range === "day") previousLocalStart = addDays(localStart, -1);
  else if (range === "week") previousLocalStart = addWeeks(localStart, -1);
  else if (range === "month") previousLocalStart = addMonths(localStart, -1);
  else previousLocalStart = addYears(localStart, -1);

  let previousLocalEnd: Date;
  if (isCurrent) {
    previousLocalEnd = addDays(previousLocalStart, elapsedDays);
    if (range === "month") {
      previousLocalEnd = new Date(
        Math.min(
          addDays(previousLocalStart, elapsedDays).getTime(),
          addMonths(previousLocalStart, 1).getTime()
        )
      );
    }
    if (range === "year") {
      previousLocalEnd = new Date(
        Math.min(
          addDays(previousLocalStart, elapsedDays).getTime(),
          addYears(previousLocalStart, 1).getTime()
        )
      );
    }
  } else {
    if (range === "day") previousLocalEnd = addDays(previousLocalStart, 1);
    else if (range === "week") previousLocalEnd = addWeeks(previousLocalStart, 1);
    else if (range === "month") previousLocalEnd = addMonths(previousLocalStart, 1);
    else previousLocalEnd = addYears(previousLocalStart, 1);
  }

  const startKey = format(previousLocalStart, "yyyy-MM-dd");
  const endKeyExclusive = format(previousLocalEnd, "yyyy-MM-dd");
  return {
    start: zonedStartOfDay(startKey, timeZone),
    end: zonedStartOfDay(endKeyExclusive, timeZone),
    startKey,
    endKeyExclusive,
    label: formatPeriodLabel(range, previousLocalStart),
    shortLabel:
      range === "month"
        ? format(previousLocalStart, "MMM")
        : range === "week"
          ? "last week"
          : range === "year"
            ? format(previousLocalStart, "yyyy")
            : "yesterday",
  };
}

function streakFor(
  daily: Map<string, number>,
  todayKey: string,
  thresholdSeconds: number
): { current: number; best: number; bestStart: string; bestEnd: string } {
  const reached = (key: string) => (daily.get(key) ?? 0) >= thresholdSeconds;

  let cursor = todayKey;
  if (!reached(cursor)) cursor = addDaysKey(cursor, -1);
  let current = 0;
  for (let index = 0; index < 3700; index += 1) {
    if (!reached(cursor)) break;
    current += 1;
    cursor = addDaysKey(cursor, -1);
  }

  const keys = Array.from(daily.keys()).sort();
  let best = 0;
  let bestStart = "";
  let bestEnd = "";
  let runStart = "";
  let run = 0;
  let previousKey: string | null = null;

  for (const key of keys) {
    if ((daily.get(key) ?? 0) < thresholdSeconds) continue;
    if (previousKey && addDaysKey(previousKey, 1) === key) {
      run += 1;
    } else {
      run = 1;
      runStart = key;
    }
    previousKey = key;
    if (run > best) {
      best = run;
      bestStart = runStart;
      bestEnd = key;
    }
  }

  return { current, best, bestStart, bestEnd };
}

function bestWeekFor(daily: Map<string, number>) {
  const weeks = new Map<string, number>();
  for (const [key, seconds] of daily) {
    const monday = format(
      startOfWeek(parseKey(key), { weekStartsOn: 1 }),
      "yyyy-MM-dd"
    );
    weeks.set(monday, (weeks.get(monday) ?? 0) + seconds);
  }

  let best: StatsBestWeek | null = null;
  for (const [start, seconds] of weeks) {
    if (!best || seconds > best.seconds) {
      best = {
        seconds,
        start,
        end: addDaysKey(start, 6),
      };
    }
  }
  return best;
}

export async function getStats({
  userId,
  range,
  anchor,
  tz,
  thresholdHours,
  now = new Date(),
}: {
  userId: string;
  range: StatsRange;
  anchor: string;
  tz: string;
  thresholdHours: number;
  now?: Date;
}): Promise<StatsPagePayload> {
  const timeZone = tz;
  const anchorDate = parseAnchorDate(range, anchor) ?? now;
  const thresholdSeconds = Math.max(1, Math.min(4, thresholdHours)) * 3600;
  const todayKey = dateKeyInTz(now, timeZone);

  const rawSessions = await prisma.studySession.findMany({
    where: { userId },
    select: { id: true, duration: true, tag: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  const sessions: SessionInfo[] = rawSessions
    .filter((session) => session.duration > 0)
    .map((session) => {
      const end = session.createdAt;
      const start = new Date(end.getTime() - session.duration * 1000);
      const endKey = dateKeyInTz(end, timeZone);
      const startKey = dateKeyInTz(start, timeZone);
      const startParts = zonedParts(start, timeZone);
      const endParts = zonedParts(end, timeZone);
      const dayDelta = differenceInCalendarDays(parseKey(endKey), parseKey(startKey));
      const subjectKey = normaliseSubject(session.tag);

      return {
        id: session.id,
        seconds: session.duration,
        end,
        start,
        endKey,
        startKey,
        startMinutes: startParts.hour * 60 + startParts.minute,
        endMinutes: endParts.hour * 60 + endParts.minute + dayDelta * DAY_MINUTES,
        subjectKey,
        subjectLabel: subjectLabel(subjectKey),
        color: subjectSwatch(subjectKey),
      };
    });

  const daily = dailyMap(sessions);
  const dailyCounts = dailyCountMap(sessions);
  const currentBounds = boundsFor(range, anchorDate, timeZone, now);
  const selectedKeys = dayKeysBetween(
    currentBounds.startKey,
    addDaysKey(currentBounds.lastDayKey, 1)
  );
  const selectedSet = new Set(selectedKeys);
  const selectedSessions = sessionsInKeys(sessions, selectedSet);
  const selectedTotals = sumRange(
    sessions,
    currentBounds.start,
    currentBounds.current ? now : currentBounds.end
  );

  const previous = previousBounds(
    range,
    anchorDate,
    timeZone,
    currentBounds
  );
  const previousTotals = sumRange(sessions, previous.start, previous.end);
  const previousSessions = sessions.filter(
    (session) =>
      session.end.getTime() >= previous.start.getTime() &&
      session.end.getTime() < previous.end.getTime()
  );

  // Today
  const todayStart = zonedStartOfDay(todayKey, timeZone);
  const todayEnd = zonedStartOfDay(addDaysKey(todayKey, 1), timeZone);
  const today = sumRange(sessions, todayStart, todayEnd);
  const yesterdayStart = zonedStartOfDay(addDaysKey(todayKey, -1), timeZone);
  const yesterday = sumRange(sessions, yesterdayStart, todayStart);

  // Current week (Mon -> now), anchored to the user's local calendar day.
  const weekStartKey = format(
    startOfWeek(parseKey(todayKey), { weekStartsOn: 1 }),
    "yyyy-MM-dd"
  );
  const weekStart = zonedStartOfDay(weekStartKey, timeZone);
  const weekEnd = zonedStartOfDay(addDaysKey(todayKey, 1), timeZone);
  const week = sumRange(sessions, weekStart, weekEnd);
  const previousWeekStart = zonedStartOfDay(
    addDaysKey(weekStartKey, -7),
    timeZone
  );
  const previousWeekEnd = zonedStartOfDay(
    addDaysKey(todayKey, -6),
    timeZone
  );
  const previousWeek = sumRange(sessions, previousWeekStart, previousWeekEnd);

  const last7Keys = Array.from({ length: 7 }, (_, index) =>
    addDaysKey(todayKey, index - 6)
  );
  const week7Keys = Array.from({ length: 7 }, (_, index) =>
    addDaysKey(weekStartKey, index)
  );

  const streak = streakFor(daily, todayKey, thresholdSeconds);

  const todayKpi: StatsKpi = {
    key: "today",
    label: "Today",
    seconds: today.seconds,
    sessions: today.sessions,
    previousSeconds: yesterday.seconds,
    trend: trend(today.seconds, yesterday.seconds),
    sparkline: dailyValues(daily, last7Keys),
  };

  const weekKpi: StatsKpi = {
    key: "week",
    label: "This week",
    seconds: week.seconds,
    sessions: week.sessions,
    previousSeconds: previousWeek.seconds,
    trend: trend(week.seconds, previousWeek.seconds),
    sparkline: dailyValues(daily, week7Keys),
  };

  const selectedKpi: StatsKpi = {
    key: "range",
    label: formatKpiRangeLabel(range, anchorDate, parseKey(todayKey)),
    seconds: selectedTotals.seconds,
    sessions: selectedTotals.sessions,
    previousSeconds: previousTotals.seconds,
    trend: trend(selectedTotals.seconds, previousTotals.seconds),
    sparkline: buckets7(dailyValues(daily, selectedKeys)),
  };

  const streakKpi: StatsKpi = {
    key: "streak",
    label: "Current streak",
    seconds: streak.current,
    sessions: 0,
    previousSeconds: 0,
    trend: null,
    sparkline: dailyValues(daily, last7Keys),
    bestDays: streak.best,
  };

  // Contribution calendar: the selected month (or the whole year for Year).
  const contributionStart =
    range === "year" ? startOfYear(anchorDate) : startOfMonth(anchorDate);
  const contributionEnd =
    range === "year" ? addYears(contributionStart, 1) : addMonths(contributionStart, 1);
  const contributionKeys = dayKeysBetween(
    format(contributionStart, "yyyy-MM-dd"),
    format(contributionEnd, "yyyy-MM-dd")
  );
  const contributionValues = dailyValues(daily, contributionKeys);
  const contributionTotal = contributionValues.reduce((sum, value) => sum + value, 0);
  const contributionActiveDays = contributionValues.filter(
    (value) => value > 0
  ).length;
  const dailyTotals = {
    current: selectedKeys.map((date) => ({
      date,
      seconds: daily.get(date) ?? 0,
      sessions: dailyCounts.get(date) ?? 0,
    })),
    previous: dayKeysBetween(
      previous.startKey,
      previous.endKeyExclusive
    ).map((date) => ({
      date,
      seconds: daily.get(date) ?? 0,
      sessions: dailyCounts.get(date) ?? 0,
    })),
  };
  const contribution: StatsContribution = {
    mode: range === "year" ? "year" : "month",
    label:
      range === "year"
        ? format(contributionStart, "yyyy")
        : formatMonthLabel(contributionStart),
    days: contributionKeys.map((date, index) => ({
      date,
      seconds: contributionValues[index],
      sessions: dailyCounts.get(date) ?? 0,
    })),
    activeDays: contributionActiveDays,
    averageSeconds: contributionActiveDays
      ? contributionTotal / contributionActiveDays
      : 0,
    totalSeconds: contributionTotal,
    thresholds: contributionThresholds(contributionValues),
  };

  // Pace chart.
  const paceValues: { label: string; current: number; previous: number }[] = [];

  if (range === "day") {
    const currentDaySessions = sessions.filter(
      (session) => session.endKey === currentBounds.startKey
    );
    const previousDaySessions = sessions.filter(
      (session) => session.endKey === previous.startKey
    );
    const currentHours = Array(24).fill(0) as number[];
    const previousHours = Array(24).fill(0) as number[];
    for (const session of currentDaySessions) {
      const hour = zonedParts(session.end, timeZone).hour;
      currentHours[hour] += session.seconds;
    }
    for (const session of previousDaySessions) {
      const hour = zonedParts(session.end, timeZone).hour;
      previousHours[hour] += session.seconds;
    }
    let currentSum = 0;
    let previousSum = 0;
    for (let hour = 0; hour < 24; hour += 1) {
      currentSum += currentHours[hour];
      previousSum += previousHours[hour];
      const suffix = hour < 12 ? "AM" : "PM";
      paceValues.push({
        label: `${hour % 12 || 12} ${suffix}`,
        current: currentSum,
        previous: previousSum,
      });
    }
  } else if (range === "week") {
    const currentKeys = Array.from({ length: 7 }, (_, index) =>
      addDaysKey(currentBounds.startKey, index)
    );
    const previousKeys = dayKeysBetween(
      previous.startKey,
      previous.endKeyExclusive
    );
    let currentSum = 0;
    let previousSum = 0;
    currentKeys.forEach((key, index) => {
      currentSum += daily.get(key) ?? 0;
      previousSum += daily.get(previousKeys[index]) ?? 0;
      paceValues.push({
        label: format(parseKey(key), "EEE"),
        current: currentSum,
        previous: previousSum,
      });
    });
  } else if (range === "month") {
    const currentKeys = selectedKeys;
    const previousKeys = dayKeysBetween(
      previous.startKey,
      previous.endKeyExclusive
    );
    let currentSum = 0;
    let previousSum = 0;
    currentKeys.forEach((key, index) => {
      currentSum += daily.get(key) ?? 0;
      previousSum += previousKeys[index]
        ? daily.get(previousKeys[index]) ?? 0
        : 0;
      paceValues.push({
        label: String(parseKey(key).getDate()),
        current: currentSum,
        previous: previousSum,
      });
    });
  } else {
    const currentMonths = Array.from({ length: 12 }, (_, index) =>
      addMonths(startOfYear(anchorDate), index)
    );
    const currentMonthKeys = currentMonths.map((month) =>
      format(month, "yyyy-MM")
    );
    const previousMonthKeys = currentMonths.map((month) =>
      format(addYears(month, -1), "yyyy-MM")
    );
    const currentMonthMap = new Map<string, number>();
    for (const session of selectedSessions) {
      const key = session.endKey.slice(0, 7);
      currentMonthMap.set(key, (currentMonthMap.get(key) ?? 0) + session.seconds);
    }
    const previousMonthMap = new Map<string, number>();
    for (const session of previousSessions) {
      const key = session.endKey.slice(0, 7);
      previousMonthMap.set(key, (previousMonthMap.get(key) ?? 0) + session.seconds);
    }
    let currentSum = 0;
    let previousSum = 0;
    currentMonths.forEach((month, index) => {
      currentSum += currentMonthMap.get(currentMonthKeys[index]) ?? 0;
      previousSum += previousMonthMap.get(previousMonthKeys[index]) ?? 0;
      paceValues.push({
        label: format(month, "MMM"),
        current: currentSum,
        previous: previousSum,
      });
    });
  }

  const pacePoints: StatsPacePoint[] = paceValues;
  const paceTotalCurrent = pacePoints.at(-1)?.current ?? 0;
  const paceTotalPrevious = pacePoints.at(-1)?.previous ?? 0;
  const pace: StatsPace = {
    title:
      range === "day"
        ? "Pace vs previous day"
        : `Pace vs last ${rangeNoun(range)}`,
    currentLabel:
      range === "month"
        ? format(anchorDate, "MMM")
        : range === "week"
          ? "This week"
          : range === "year"
            ? format(anchorDate, "yyyy")
            : format(anchorDate, "MMM d"),
    previousLabel:
      range === "month"
        ? format(addMonths(anchorDate, -1), "MMM")
        : range === "week"
          ? "Last week"
          : range === "year"
            ? format(addYears(anchorDate, -1), "yyyy")
            : "Previous day",
    points: pacePoints,
    totalCurrent: paceTotalCurrent,
    totalPrevious: paceTotalPrevious,
    differenceSeconds: paceTotalCurrent - paceTotalPrevious,
    trend: trend(paceTotalCurrent, paceTotalPrevious),
  };

  // Session blocks for the last 14 days (and the last 7-day strip).
  const last14Keys = Array.from({ length: 14 }, (_, index) =>
    addDaysKey(todayKey, index - 13)
  );
  const last14Set = new Set(last14Keys);
  const displaySessions = sessions.map((session) => ({
    session,
    display: displayDayFor(session),
  }));
  const last14Sessions: StatsSessionBlock[] = displaySessions
    .filter(({ display }) => last14Set.has(display.key))
    .map(({ session, display }) => ({
      id: session.id,
      date: display.key,
      start: session.start.toISOString(),
      end: session.end.toISOString(),
      seconds: session.seconds,
      subject: session.subjectKey,
      label: session.subjectLabel,
      color: session.color,
      startMinutes: display.startMinutes,
      endMinutes: display.endMinutes,
    }));

  // Subject totals for the selected range.
  const currentSubjectMap = new Map<string, number>();
  for (const session of selectedSessions) {
    currentSubjectMap.set(
      session.subjectKey,
      (currentSubjectMap.get(session.subjectKey) ?? 0) + session.seconds
    );
  }
  const previousSubjectMap = new Map<string, number>();
  for (const session of previousSessions) {
    previousSubjectMap.set(
      session.subjectKey,
      (previousSubjectMap.get(session.subjectKey) ?? 0) + session.seconds
    );
  }
  const selectedSubjectTotal = Array.from(currentSubjectMap.values()).reduce(
    (sum, value) => sum + value,
    0
  );
  const subjects: StatsSubject[] = Array.from(currentSubjectMap.entries())
    .map(([key, seconds]) => {
      const previousSeconds = previousSubjectMap.get(key) ?? 0;
      return {
        key,
        label: subjectLabel(key),
        color: subjectSwatch(key),
        seconds,
        share: selectedSubjectTotal > 0 ? seconds / selectedSubjectTotal : 0,
        previousSeconds,
        change: trend(seconds, previousSeconds),
      };
    })
    .sort((a, b) => b.seconds - a.seconds);

  // First start / last end for each of the last 14 days.
  const startStopDays: StatsStartStopDay[] = [];
  const startTimes: number[] = [];
  const endTimes: number[] = [];

  for (const key of last14Keys) {
    const daySessions = displaySessions.filter(
      ({ display }) => display.key === key
    );
    if (daySessions.length === 0) {
      startStopDays.push({
        date: key,
        startMinutes: null,
        endMinutes: null,
        seconds: 0,
      });
      continue;
    }

    const firstStart = Math.min(
      ...daySessions.map(({ display }) => display.startMinutes)
    );
    const lastEnd = Math.max(
      ...daySessions.map(({ display }) => display.endMinutes)
    );
    const seconds = daySessions.reduce(
      (sum, { session }) => sum + session.seconds,
      0
    );
    startTimes.push(firstStart);
    endTimes.push(lastEnd);
    startStopDays.push({
      date: key,
      startMinutes: firstStart,
      endMinutes: lastEnd,
      seconds,
    });
  }

  const averageStart = startTimes.length
    ? startTimes.reduce((sum, value) => sum + value, 0) / startTimes.length
    : null;
  const averageEnd = endTimes.length
    ? endTimes.reduce((sum, value) => sum + value, 0) / endTimes.length
    : null;
  const spread = startTimes.length
    ? Math.sqrt(
        startTimes.reduce(
          (sum, value) => sum + (value - (averageStart ?? 0)) ** 2,
          0
        ) / startTimes.length
      )
    : null;
  const startStop: StatsStartStop = {
    days: startStopDays,
    averageStartMinutes: averageStart,
    averageEndMinutes: averageEnd,
    spreadMinutes: spread,
  };

  // Hour-of-day minutes for the last 14 days.
  const hourValues = Array(24).fill(0) as number[];
  for (const session of sessions) {
    if (!last14Set.has(session.startKey)) continue;
    const hour = zonedParts(session.start, timeZone).hour;
    hourValues[hour] += session.seconds;
  }
  const hours: StatsHourPoint[] = hourValues.map((seconds, hour) => ({
    hour,
    seconds,
  }));
  const peakHour = hourValues.some((value) => value > 0)
    ? hourValues.indexOf(Math.max(...hourValues))
    : null;

  // Streak card and records. Use the user's local calendar month, not the
  // server's, so the count is correct around midnight and DST changes.
  const currentMonthStartKey = `${todayKey.slice(0, 7)}-01`;
  const monthKeys = dayKeysBetween(
    currentMonthStartKey,
    addDaysKey(todayKey, 1)
  );
  const monthTotal = monthKeys.length;
  const monthDays: StatsStreakDay[] = monthKeys.map((key) => ({
    date: key,
    seconds: daily.get(key) ?? 0,
    reached: (daily.get(key) ?? 0) >= thresholdSeconds,
  }));
  const monthReached = monthDays.filter((day) => day.reached).length;
  const last14Days: StatsStreakDay[] = last14Keys.map((key) => ({
    date: key,
    seconds: daily.get(key) ?? 0,
    reached: (daily.get(key) ?? 0) >= thresholdSeconds,
  }));
  const streakData: StatsStreak = {
    current: streak.current,
    best: streak.best,
    thresholdHours: Math.max(1, Math.min(4, thresholdHours)),
    last14: last14Days,
    monthDays,
    monthReached,
    monthTotal,
    monthLabel: format(parseKey(currentMonthStartKey), "MMMM"),
  };

  const longestSession = sessions.reduce<SessionInfo | null>(
    (best, session) => (!best || session.seconds > best.seconds ? session : best),
    null
  );
  const longestSessionRecord: StatsRecordValue | null = longestSession
    ? {
        seconds: longestSession.seconds,
        date: longestSession.endKey,
        subject: longestSession.subjectLabel,
      }
    : null;

  let bestDay: StatsRecordValue | null = null;
  for (const [key, seconds] of daily) {
    if (!bestDay || seconds > bestDay.seconds) {
      bestDay = { seconds, date: key };
    }
  }
  const bestWeek = bestWeekFor(daily);

  const longestStreak: StatsLongestStreak | null =
    streak.best > 0
      ? {
          days: streak.best,
          start: streak.bestStart,
          end: streak.bestEnd,
        }
      : null;

  const records: StatsRecords = {
    longestSession: longestSessionRecord,
    bestDay,
    bestWeek,
    longestStreak,
  };

  // Rule-based insights. Require at least seven active days in the last 90.
  const last90Keys = Array.from({ length: 90 }, (_, index) =>
    addDaysKey(todayKey, index - 89)
  );
  const activeRecentDays = last90Keys.filter(
    (key) => (daily.get(key) ?? 0) > 0
  ).length;
  const insights: StatsInsight[] = [];
  if (activeRecentDays >= 7) {
    if (peakHour !== null) {
      insights.push({
        kind: "hour",
        text: `Your best hour is ${formatHourRange(peakHour).split(" to ")[0]}.`,
      });
    }
    if (previousTotals.seconds > 0) {
      const percent = Math.abs(
        ((selectedTotals.seconds - previousTotals.seconds) /
          previousTotals.seconds) *
          100
      );
      const direction = selectedTotals.seconds >= previousTotals.seconds ? "ahead of" : "behind";
      if (percent >= 1) {
        insights.push({
          kind: "pace",
          text: `You are ${Math.round(percent)}% ${direction} ${previous.label}.`,
        });
      }
    }

    const weekdayTotals = Array(7).fill(0) as number[];
    const weekdayCounts = Array(7).fill(0) as number[];
    for (const key of last90Keys) {
      const day = getDay(parseKey(key));
      weekdayCounts[day] += 1;
      weekdayTotals[day] += daily.get(key) ?? 0;
    }
    const weekdayAverages = weekdayTotals.map((total, index) =>
      weekdayCounts[index] ? total / weekdayCounts[index] : 0
    );
    const weekendAverage =
      (weekdayAverages[0] + weekdayAverages[6]) / 2;
    const weekdayAverage =
      weekdayAverages.slice(1, 6).reduce((sum, value) => sum + value, 0) / 5;
    if (weekendAverage > weekdayAverage * 1.2) {
      insights.push({
        kind: "weekday",
        text: "Weekends are your strongest days.",
      });
    } else {
      const bestWeekday = weekdayAverages.indexOf(
        Math.max(...weekdayAverages)
      );
      const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      insights.push({
        kind: "weekday",
        text: `${names[bestWeekday]} is your strongest day.`,
      });
    }
  }

  return {
    range,
    anchor,
    timezone: timeZone,
    generatedAt: now.toISOString(),
    periodLabel: formatPeriodLabel(range, anchorDate),
    previousLabel: previous.label,
    previousShortLabel: previous.shortLabel,
    hasSessions: selectedTotals.seconds > 0,
    kpis: {
      today: todayKpi,
      week: weekKpi,
      range: selectedKpi,
      streak: streakKpi,
    },
    contribution,
    dailyTotals,
    pace,
    sessions: last14Sessions,
    subjects,
    startStop,
    hours,
    peakHour,
    streak: streakData,
    records,
    insights,
    focusQuality: null,
  };
}
