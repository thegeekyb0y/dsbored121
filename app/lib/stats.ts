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
