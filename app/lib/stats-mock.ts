/**
 * TEMPORARY DEMO DATA for design review only.
 *
 * Turned on with `?demo=1`. Delete this file, the import and the `demo`
 * branches in StatsPage before opening the PR.
 */
import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  format,
  getDay,
  startOfMonth,
  startOfWeek,
  startOfYear,
} from "date-fns";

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
  periodStart,
  type StatsRange,
} from "@/app/lib/stats-range";

const DEMO_NOW = new Date(2026, 11, 4, 18, 0);
const DEMO_TODAY_KEY = "2026-12-04";

const SUBJECTS = [
  { key: "Math", label: "Math", color: "var(--azure)" },
  { key: "Physics", label: "Physics", color: "var(--amber)" },
  { key: "Computer Science", label: "Computer Science", color: "var(--mint)" },
  { key: "Chemistry", label: "Chemistry", color: "var(--cyan)" },
  { key: "Biology", label: "Biology", color: "var(--teal)" },
] as const;

const CONTRIBUTION_WEIGHTS = [0.33, 0.24, 0.18, 0.14, 0.11];
const PREVIOUS_WEIGHTS = [0.29, 0.25, 0.19, 0.15, 0.12];

function parseKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function keyOf(date: Date) {
  return format(date, "yyyy-MM-dd");
}

function addDaysKey(key: string, amount: number) {
  return keyOf(addDays(parseKey(key), amount));
}

function dayKeys(startKey: string, endKeyExclusive: string) {
  const keys: string[] = [];
  let cursor = startKey;
  for (let index = 0; index < 400; index += 1) {
    if (cursor >= endKeyExclusive) break;
    keys.push(cursor);
    cursor = addDaysKey(cursor, 1);
  }
  return keys;
}

function hash(value: string) {
  let result = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index);
    result = Math.imul(result, 16777619);
  }
  return (result >>> 0) / 4294967295;
}

/** Deterministic daily minutes, with a rest day roughly every 12 days. */
function minutesFor(key: string, salt = 0) {
  if (key === DEMO_TODAY_KEY) return 220;

  const date = parseKey(key);
  const weekday = date.getDay();
  const random = hash(`${key}|${salt}`);

  if (random < 0.07) return 0;
  if (weekday === 0 && random < 0.55) return 0;

  const weekend = weekday === 0 || weekday === 6;
  const base = weekend ? 78 : 58;
  const boost = weekday === 2 || weekday === 4 ? 34 : 0;
  const variation = Math.round(hash(`${key}|v|${salt}`) * 105);
  return Math.min(230, base + boost + variation);
}

function previousSecondsFor(key: string) {
  return Math.round(minutesFor(key, 1) * 0.8) * 60;
}

function secondsFor(key: string) {
  return minutesFor(key) * 60;
}

function sessionCountFor(key: string) {
  const minutes = minutesFor(key);
  if (minutes <= 0) return 0;
  if (minutes >= 200) return 4;
  if (minutes >= 120) return 3;
  if (minutes >= 60) return 2;
  return 1;
}

function splitTotal(total: number, parts: number) {
  const base = Math.floor(total / parts);
  const chunks = Array.from({ length: parts }, () => base);
  chunks[chunks.length - 1] += total - base * parts;
  return chunks;
}

function sessionsForDay(key: string, totalMinutes: number): StatsSessionBlock[] {
  if (totalMinutes <= 0) return [];

  const parts =
    totalMinutes >= 200 ? 4 : totalMinutes >= 120 ? 3 : totalMinutes >= 60 ? 2 : 1;
  const chunks = splitTotal(totalMinutes, parts);
  const slots =
    parts === 4
      ? [9 * 60, 12 * 60 + 30, 15 * 60 + 30, 20 * 60]
      : parts === 3
        ? [9 * 60 + 30, 14 * 60, 19 * 60]
        : parts === 2
          ? [10 * 60, 18 * 60]
          : [11 * 60];

  return chunks.map((chunk, index) => {
    const jitter = Math.round(hash(`${key}|session|${index}`) * 30) - 15;
    let start = Math.round(slots[index] + jitter);
    start = Math.max(6 * 60, start);
    let end = start + chunk;
    if (end > 26 * 60) {
      end = 26 * 60;
      start = Math.max(6 * 60, end - chunk);
    }

    const subject =
      SUBJECTS[
        (Math.floor(hash(`${key}|subject|${index}`) * SUBJECTS.length) + index) %
          SUBJECTS.length
      ];
    const startDate = new Date(parseKey(key).getTime() + start * 60_000);
    const endDate = new Date(parseKey(key).getTime() + end * 60_000);

    return {
      id: `${key}-${index}`,
      date: key,
      start: startDate.toISOString(),
      end: endDate.toISOString(),
      seconds: chunk * 60,
      subject: subject.key,
      label: subject.label,
      color: subject.color,
      startMinutes: start,
      endMinutes: end,
    };
  });
}

function trend(current: number, previous: number) {
  if (previous <= 0) return null;
  return ((current - previous) / previous) * 100;
}

function buckets7(values: number[]) {
  if (values.length === 0) return Array(7).fill(0);
  return Array.from({ length: 7 }, (_, index) => {
    const start = Math.floor((index * values.length) / 7);
    const end = Math.floor(((index + 1) * values.length) / 7);
    let sum = 0;
    for (let cursor = start; cursor < end; cursor += 1) sum += values[cursor];
    return sum;
  });
}

function quantile(values: number[], ratio: number) {
  if (values.length === 0) return 0;
  const index = (values.length - 1) * ratio;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  if (lower === upper) return values[lower];
  return values[lower] + (values[upper] - values[lower]) * (index - lower);
}

function contributionThresholds(values: number[]) {
  const active = values.filter((value) => value > 0).sort((a, b) => a - b);
  if (active.length === 0) return [0, 0, 0, 0] as const;
  if (active.length < 5) {
    const max = active[active.length - 1];
    return [max * 0.2, max * 0.4, max * 0.6, max * 0.8] as const;
  }
  return [
    quantile(active, 0.2),
    quantile(active, 0.4),
    quantile(active, 0.6),
    quantile(active, 0.8),
  ] as const;
}

function hourLabel(hour: number) {
  const suffix = hour < 12 ? "AM" : "PM";
  return `${hour % 12 || 12} ${suffix}`;
}

export function buildMockStats(
  range: StatsRange,
  anchor: string,
  thresholdHours: number
): StatsPagePayload {
  const anchorDate = parseAnchorDate(range, anchor) ?? DEMO_NOW;
  const localStart = periodStart(range, anchorDate);
  const previousStart =
    range === "day"
      ? addDays(localStart, -1)
      : range === "week"
        ? addWeeks(localStart, -1)
        : range === "month"
          ? addMonths(localStart, -1)
          : addYears(localStart, -1);

  const currentKeys = dayKeys(
    keyOf(localStart),
    keyOf(
      range === "day"
        ? addDays(localStart, 1)
        : range === "week"
          ? addWeeks(localStart, 1)
          : range === "month"
            ? addMonths(localStart, 1)
            : addYears(localStart, 1)
    )
  );
  const previousKeys = dayKeys(
    keyOf(previousStart),
    keyOf(
      range === "day"
        ? addDays(previousStart, 1)
        : range === "week"
          ? addWeeks(previousStart, 1)
          : range === "month"
            ? addMonths(previousStart, 1)
            : addYears(previousStart, 1)
    )
  );

  const currentValues = currentKeys.map(secondsFor);
  const previousValues = previousKeys.map(previousSecondsFor);
  const currentTotal = currentValues.reduce((sum, value) => sum + value, 0);
  const previousTotal = previousValues.reduce((sum, value) => sum + value, 0);

  const demoWindowKeys = Array.from({ length: 120 }, (_, index) =>
    addDaysKey(DEMO_TODAY_KEY, index - 119)
  );
  const demoDaily = new Map(
    demoWindowKeys.map((key) => [key, secondsFor(key)])
  );
  const demoSeconds = (key: string) => demoDaily.get(key) ?? secondsFor(key);

  const todayKey = DEMO_TODAY_KEY;
  const yesterdayKey = addDaysKey(todayKey, -1);
  const weekStart = startOfWeek(parseKey(todayKey), { weekStartsOn: 1 });
  const weekKeys = Array.from({ length: 7 }, (_, index) =>
    keyOf(addDays(weekStart, index))
  );
  const last7Keys = Array.from({ length: 7 }, (_, index) =>
    addDaysKey(todayKey, index - 6)
  );
  const todaySeconds = demoSeconds(todayKey);
  const yesterdaySeconds = demoSeconds(yesterdayKey);
  const elapsedWeekKeys = weekKeys.filter((key) => key <= DEMO_TODAY_KEY);
  const weekSeconds = elapsedWeekKeys.reduce(
    (sum, key) => sum + demoSeconds(key),
    0
  );
  const previousWeekSeconds = elapsedWeekKeys.reduce(
    (sum, key) => sum + previousSecondsFor(addDaysKey(key, -7)),
    0
  );

  const last14Keys = Array.from({ length: 14 }, (_, index) =>
    addDaysKey(todayKey, index - 13)
  );
  const last14Sessions = last14Keys.flatMap((key) =>
    sessionsForDay(key, minutesFor(key))
  );

  const hourValues = Array(24).fill(0) as number[];
  for (const session of last14Sessions) {
    const hour = Math.floor(session.startMinutes / 60) % 24;
    hourValues[hour] += session.seconds;
  }
  const hours: StatsHourPoint[] = hourValues.map((seconds, hour) => ({
    hour,
    seconds,
  }));
  const peakHour = hourValues.some((value) => value > 0)
    ? hourValues.indexOf(Math.max(...hourValues))
    : null;

  const thresholdSeconds = Math.max(1, Math.min(4, thresholdHours)) * 3600;
  const isReached = (key: string) => demoSeconds(key) >= thresholdSeconds;

  let streakCursor = todayKey;
  if (!isReached(streakCursor)) streakCursor = addDaysKey(streakCursor, -1);
  let currentStreak = 0;
  for (let index = 0; index < 120; index += 1) {
    if (!isReached(streakCursor)) break;
    currentStreak += 1;
    streakCursor = addDaysKey(streakCursor, -1);
  }

  let bestStreak = 0;
  let bestStreakStart = "";
  let bestStreakEnd = "";
  let runStart = "";
  let runLength = 0;
  let previousRunKey: string | null = null;
  const sortedWindow = [...demoDaily.keys()].sort();
  for (const key of sortedWindow) {
    if (!isReached(key)) continue;
    if (previousRunKey && addDaysKey(previousRunKey, 1) === key) {
      runLength += 1;
    } else {
      runLength = 1;
      runStart = key;
    }
    previousRunKey = key;
    if (runLength > bestStreak) {
      bestStreak = runLength;
      bestStreakStart = runStart;
      bestStreakEnd = key;
    }
  }

  const last14: StatsStreakDay[] = last14Keys.map((key) => ({
    date: key,
    seconds: demoSeconds(key),
    reached: isReached(key),
  }));
  const monthStartKey = `${DEMO_TODAY_KEY.slice(0, 7)}-01`;
  const monthKeys = dayKeys(
    monthStartKey,
    addDaysKey(DEMO_TODAY_KEY, 1)
  );
  const monthDays: StatsStreakDay[] = monthKeys.map((key) => ({
    date: key,
    seconds: demoSeconds(key),
    reached: isReached(key),
  }));
  const monthReached = monthDays.filter((day) => day.reached).length;
  const streak: StatsStreak = {
    current: currentStreak,
    best: bestStreak,
    thresholdHours,
    last14,
    monthDays,
    monthReached,
    monthTotal: monthDays.length,
    monthLabel: format(parseKey(monthStartKey), "MMMM"),
  };

  const todayKpi: StatsKpi = {
    key: "today",
    label: "Today",
    seconds: todaySeconds,
    sessions: sessionCountFor(todayKey),
    previousSeconds: yesterdaySeconds,
    trend: trend(todaySeconds, yesterdaySeconds),
    sparkline: last7Keys.map(demoSeconds),
  };
  const weekKpi: StatsKpi = {
    key: "week",
    label: "This week",
    seconds: weekSeconds,
    sessions: elapsedWeekKeys.reduce(
      (sum, key) => sum + sessionCountFor(key),
      0
    ),
    previousSeconds: previousWeekSeconds,
    trend: trend(weekSeconds, previousWeekSeconds),
    sparkline: weekKeys.map((key) =>
      key <= DEMO_TODAY_KEY ? demoSeconds(key) : 0
    ),
  };
  const rangeKpi: StatsKpi = {
    key: "range",
    label: formatKpiRangeLabel(range, anchorDate, DEMO_NOW),
    seconds: currentTotal,
    sessions: currentKeys.reduce(
      (sum, key) => sum + sessionCountFor(key),
      0
    ),
    previousSeconds: previousTotal,
    trend: trend(currentTotal, previousTotal),
    sparkline: buckets7(currentValues),
  };
  const streakKpi: StatsKpi = {
    key: "streak",
    label: "Current streak",
    seconds: currentStreak,
    sessions: 0,
    previousSeconds: 0,
    trend: null,
    sparkline: last7Keys.map(demoSeconds),
    bestDays: bestStreak,
  };

  const subjectCurrentTotal = currentTotal;
  let allocated = 0;
  const subjects: StatsSubject[] = SUBJECTS.map((subject, index) => {
    const seconds =
      index === SUBJECTS.length - 1
        ? subjectCurrentTotal - allocated
        : Math.round(subjectCurrentTotal * CONTRIBUTION_WEIGHTS[index]);
    allocated += seconds;
    const previousSeconds = Math.round(
      previousTotal * PREVIOUS_WEIGHTS[index]
    );
    return {
      key: subject.key,
      label: subject.label,
      color: subject.color,
      seconds,
      share: subjectCurrentTotal > 0 ? seconds / subjectCurrentTotal : 0,
      previousSeconds,
      change: trend(seconds, previousSeconds),
    };
  }).sort((a, b) => b.seconds - a.seconds);

  const contributionStart =
    range === "year" ? startOfYear(anchorDate) : startOfMonth(anchorDate);
  const contributionEnd =
    range === "year"
      ? addYears(contributionStart, 1)
      : addMonths(contributionStart, 1);
  const contributionKeys = dayKeys(
    keyOf(contributionStart),
    keyOf(contributionEnd)
  );
  const contributionValues = contributionKeys.map(secondsFor);
  const contributionActive = contributionValues.filter((value) => value > 0);
  const contribution: StatsContribution = {
    mode: range === "year" ? "year" : "month",
    label:
      range === "year"
        ? format(contributionStart, "yyyy")
        : format(contributionStart, "MMMM yyyy"),
    days: contributionKeys.map((date, index) => ({
      date,
      seconds: contributionValues[index],
      sessions: sessionCountFor(date),
    })),
    activeDays: contributionActive.length,
    averageSeconds:
      contributionActive.length > 0
        ? contributionActive.reduce((sum, value) => sum + value, 0) /
          contributionActive.length
        : 0,
    totalSeconds: contributionValues.reduce((sum, value) => sum + value, 0),
    thresholds: [...contributionThresholds(contributionValues)] as [
      number,
      number,
      number,
      number,
    ],
  };

  const pacePoints: StatsPacePoint[] = [];
  if (range === "day") {
    const weights = [
      0, 0, 0, 0, 0, 0, 1, 2, 4, 7, 10, 9, 6, 7, 10, 8, 5, 4, 6, 8, 5, 3,
      1, 0,
    ];
    const weightTotal = weights.reduce((sum, value) => sum + value, 0);
    let currentSum = 0;
    let previousSum = 0;
    weights.forEach((weight, index) => {
      currentSum += (currentTotal * weight) / weightTotal;
      previousSum += (previousTotal * weight) / weightTotal;
      const suffix = index < 12 ? "AM" : "PM";
      pacePoints.push({
        label: `${index % 12 || 12} ${suffix}`,
        current: currentSum,
        previous: previousSum,
      });
    });
  } else if (range === "year") {
    const currentMonths = Array(12).fill(0) as number[];
    const previousMonths = Array(12).fill(0) as number[];
    currentKeys.forEach((key, index) => {
      currentMonths[parseKey(key).getMonth()] += currentValues[index];
    });
    previousKeys.forEach((key, index) => {
      previousMonths[parseKey(key).getMonth()] += previousValues[index];
    });

    let currentSum = 0;
    let previousSum = 0;
    for (let month = 0; month < 12; month += 1) {
      currentSum += currentMonths[month];
      previousSum += previousMonths[month];
      pacePoints.push({
        label: format(addMonths(localStart, month), "MMM"),
        current: currentSum,
        previous: previousSum,
      });
    }
  } else {
    const pointTotal = currentValues.length;
    let currentSum = 0;
    let previousSum = 0;
    for (let index = 0; index < pointTotal; index += 1) {
      currentSum += currentValues[index] ?? 0;
      previousSum += previousValues[index] ?? 0;
      const label =
        range === "week"
          ? format(parseKey(currentKeys[index]), "EEE")
          : String(index + 1);
      pacePoints.push({
        label,
        current: currentSum,
        previous: previousSum,
      });
    }
  }

  const previousLabel = formatPeriodLabel(range, previousStart);
  const pace: StatsPace = {
    title:
      range === "day"
        ? "Pace vs previous day"
        : range === "week"
          ? "Pace vs last week"
          : range === "month"
            ? "Pace vs last month"
            : "Pace vs last year",
    currentLabel:
      range === "day"
        ? "Today"
        : range === "week"
          ? "This week"
          : range === "month"
            ? format(anchorDate, "MMM")
            : format(anchorDate, "yyyy"),
    previousLabel:
      range === "day"
        ? "Yesterday"
        : range === "week"
          ? "Last week"
          : range === "month"
            ? format(previousStart, "MMM")
            : format(previousStart, "yyyy"),
    points: pacePoints,
    totalCurrent: currentTotal,
    totalPrevious: previousTotal,
    differenceSeconds: currentTotal - previousTotal,
    trend: trend(currentTotal, previousTotal),
  };

  const startStopDays: StatsStartStopDay[] = [];
  const startTimes: number[] = [];
  const endTimes: number[] = [];
  for (const key of last14Keys) {
    const daySessions = last14Sessions.filter(
      (session) => session.date === key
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
      ...daySessions.map((session) => session.startMinutes)
    );
    const lastEnd = Math.max(
      ...daySessions.map((session) => session.endMinutes)
    );
    startTimes.push(firstStart);
    endTimes.push(lastEnd);
    startStopDays.push({
      date: key,
      startMinutes: firstStart,
      endMinutes: lastEnd,
      seconds: daySessions.reduce((sum, session) => sum + session.seconds, 0),
    });
  }
  const averageStart = startTimes.length
    ? startTimes.reduce((sum, value) => sum + value, 0) / startTimes.length
    : null;
  const averageEnd = endTimes.length
    ? endTimes.reduce((sum, value) => sum + value, 0) / endTimes.length
    : null;
  const spread =
    startTimes.length > 0 && averageStart !== null
      ? Math.sqrt(
          startTimes.reduce(
            (sum, value) => sum + (value - averageStart) ** 2,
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

  const longestSession = last14Sessions.reduce<StatsSessionBlock | null>(
    (best, session) => (!best || session.seconds > best.seconds ? session : best),
    null
  );
  let bestDay: StatsRecordValue | null = null;
  for (const key of demoWindowKeys) {
    const seconds = demoSeconds(key);
    if (!bestDay || seconds > bestDay.seconds) {
      bestDay = { seconds, date: key };
    }
  }
  const weekTotals = new Map<string, number>();
  for (const key of demoWindowKeys) {
    const monday = keyOf(startOfWeek(parseKey(key), { weekStartsOn: 1 }));
    weekTotals.set(monday, (weekTotals.get(monday) ?? 0) + demoSeconds(key));
  }
  let bestWeek: StatsBestWeek | null = null;
  for (const [start, seconds] of weekTotals) {
    if (!bestWeek || seconds > bestWeek.seconds) {
      bestWeek = {
        seconds,
        start,
        end: addDaysKey(start, 6),
      };
    }
  }
  const longestStreak: StatsLongestStreak | null =
    bestStreak > 0
      ? {
          days: bestStreak,
          start: bestStreakStart,
          end: bestStreakEnd,
        }
      : null;
  const records: StatsRecords = {
    longestSession: longestSession
      ? {
          seconds: longestSession.seconds,
          date: longestSession.date,
          subject: longestSession.label,
        }
      : null,
    bestDay,
    bestWeek,
    longestStreak,
  };

  const last90Keys = Array.from({ length: 90 }, (_, index) =>
    addDaysKey(todayKey, index - 89)
  );
  const activeRecentDays = last90Keys.filter((key) => demoSeconds(key) > 0)
    .length;
  const insights: StatsInsight[] = [];
  if (activeRecentDays >= 7) {
    if (peakHour !== null) {
      insights.push({
        kind: "hour",
        text: `Your best hour is ${hourLabel(peakHour)}.`,
      });
    }
    if (previousTotal > 0) {
      const percent = Math.round(
        Math.abs(((currentTotal - previousTotal) / previousTotal) * 100)
      );
      if (percent >= 1) {
        insights.push({
          kind: "pace",
          text: `You are ${percent}% ${
            currentTotal >= previousTotal ? "ahead of" : "behind"
          } ${previousLabel}.`,
        });
      }
    }
    const weekdayTotals = Array(7).fill(0) as number[];
    const weekdayCounts = Array(7).fill(0) as number[];
    for (const key of last90Keys) {
      const weekday = getDay(parseKey(key));
      weekdayCounts[weekday] += 1;
      weekdayTotals[weekday] += demoSeconds(key);
    }
    const averages = weekdayTotals.map((total, index) =>
      weekdayCounts[index] ? total / weekdayCounts[index] : 0
    );
    const weekendAverage = (averages[0] + averages[6]) / 2;
    const weekdayAverage =
      averages.slice(1, 6).reduce((sum, value) => sum + value, 0) / 5;
    if (weekendAverage > weekdayAverage * 1.15) {
      insights.push({
        kind: "weekday",
        text: "Weekends are your strongest days.",
      });
    } else {
      const names = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
      const bestWeekday = averages.indexOf(Math.max(...averages));
      insights.push({
        kind: "weekday",
        text: `${names[bestWeekday]} is your strongest day.`,
      });
    }
  }

  const dailyTotals = {
    current: currentKeys.map((date) => ({
      date,
      seconds: secondsFor(date),
      sessions: sessionCountFor(date),
    })),
    previous: previousKeys.map((date) => ({
      date,
      seconds: previousSecondsFor(date),
      sessions: sessionCountFor(date),
    })),
  };

  return {
    range,
    anchor,
    timezone: "Asia/Calcutta",
    generatedAt: DEMO_NOW.toISOString(),
    periodLabel: formatPeriodLabel(range, anchorDate),
    previousLabel,
    previousShortLabel:
      range === "month"
        ? format(previousStart, "MMM")
        : range === "week"
          ? "last week"
          : range === "year"
            ? format(previousStart, "yyyy")
            : "yesterday",
    hasSessions: currentTotal > 0,
    kpis: {
      today: todayKpi,
      week: weekKpi,
      range: rangeKpi,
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
    streak,
    records,
    insights,
    focusQuality: null,
  };
}
