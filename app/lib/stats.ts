export interface DayPoint {
  date: string;
  day: string;
  minutes: number;
  seconds?: number;
}

export interface ActivityPoint {
  date: string;
  minutes: number;
}

/** Shape used by the dashboard rail and the nav streak chip. */
export interface StatsPayload {
  today?: { totalMinutes: number; sessionCount: number };
  week?: { totalMinutes: number; sessionCount: number };
  dailyData?: DayPoint[];
  monthActivity?: ActivityPoint[];
  insights?: {
    currentStreak?: number;
    longestStreak?: number;
    mostStudiedSubject?: string;
  };
}

import type { StatsRange } from "@/app/lib/stats-range";

export type StatsTrend = number | null;

export interface StatsKpi {
  key: "today" | "week" | "range" | "streak";
  label: string;
  seconds: number;
  sessions: number;
  previousSeconds: number;
  trend: StatsTrend;
  sparkline: number[];
  bestDays?: number;
}

export interface StatsContributionDay {
  date: string;
  seconds: number;
  sessions: number;
}

export interface StatsContribution {
  mode: "month" | "year";
  label: string;
  days: StatsContributionDay[];
  activeDays: number;
  averageSeconds: number;
  totalSeconds: number;
  thresholds: [number, number, number, number];
}

export interface StatsDailyTotals {
  current: StatsContributionDay[];
  previous: StatsContributionDay[];
}

export interface StatsPacePoint {
  label: string;
  current: number;
  previous: number;
}

export interface StatsPace {
  title: string;
  currentLabel: string;
  previousLabel: string;
  points: StatsPacePoint[];
  totalCurrent: number;
  totalPrevious: number;
  differenceSeconds: number;
  trend: StatsTrend;
}

export interface StatsSessionBlock {
  id: string;
  date: string;
  start: string;
  end: string;
  seconds: number;
  subject: string;
  label: string;
  color: string;
  startMinutes: number;
  endMinutes: number;
}

export interface StatsSubject {
  key: string;
  label: string;
  color: string;
  seconds: number;
  share: number;
  previousSeconds: number;
  change: StatsTrend;
}

export interface StatsStartStopDay {
  date: string;
  startMinutes: number | null;
  endMinutes: number | null;
  seconds: number;
}

export interface StatsStartStop {
  days: StatsStartStopDay[];
  averageStartMinutes: number | null;
  averageEndMinutes: number | null;
  spreadMinutes: number | null;
}

export interface StatsHourPoint {
  hour: number;
  seconds: number;
}

export interface StatsStreakDay {
  date: string;
  seconds: number;
  reached: boolean;
}

export interface StatsStreak {
  current: number;
  best: number;
  thresholdHours: number;
  last14: StatsStreakDay[];
  monthDays: StatsStreakDay[];
  monthReached: number;
  monthTotal: number;
  monthLabel: string;
}

export interface StatsRecordValue {
  seconds: number;
  date: string;
  subject?: string;
}

export interface StatsBestWeek {
  seconds: number;
  start: string;
  end: string;
}

export interface StatsLongestStreak {
  days: number;
  start: string;
  end: string;
}

export interface StatsRecords {
  longestSession: StatsRecordValue | null;
  bestDay: StatsRecordValue | null;
  bestWeek: StatsBestWeek | null;
  longestStreak: StatsLongestStreak | null;
}

export interface StatsInsight {
  kind: "hour" | "pace" | "weekday";
  text: string;
}

export interface StatsPagePayload {
  range: StatsRange;
  anchor: string;
  timezone: string;
  generatedAt: string;
  periodLabel: string;
  previousLabel: string;
  previousShortLabel: string;
  hasSessions: boolean;
  kpis: {
    today: StatsKpi;
    week: StatsKpi;
    range: StatsKpi;
    streak: StatsKpi;
  };
  contribution: StatsContribution;
  dailyTotals: StatsDailyTotals;
  pace: StatsPace;
  sessions: StatsSessionBlock[];
  subjects: StatsSubject[];
  startStop: StatsStartStop;
  hours: StatsHourPoint[];
  peakHour: number | null;
  streak: StatsStreak;
  records: StatsRecords;
  insights: StatsInsight[];
  focusQuality: null;
}
