import { format } from "date-fns";

export function formatDuration(seconds: number, options?: { compact?: boolean }) {
  const totalMinutes = Math.max(0, Math.round(seconds / 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (seconds > 0 && totalMinutes === 0) return "<1m";

  if (options?.compact) {
    if (hours === 0) return `${minutes}m`;
    if (minutes === 0) return `${hours}h`;
    return `${hours}h ${minutes}m`;
  }

  if (hours === 0) return `${minutes}m`;
  return `${hours}h ${minutes}m`;
}

export function formatHours(seconds: number) {
  return formatDuration(seconds);
}

export function formatDays(days: number) {
  return `${days} ${days === 1 ? "day" : "days"}`;
}

export function formatTrend(value: number | null) {
  if (value === null || !Number.isFinite(value)) return "N/A";
  return `${Math.abs(value).toFixed(0)}%`;
}

export function formatClock(minutes: number | null) {
  if (minutes === null || !Number.isFinite(minutes)) return "—";
  const totalMinutes = Math.round(minutes);
  const normalised = ((totalMinutes % 1440) + 1440) % 1440;
  const hour24 = Math.floor(normalised / 60);
  const minute = normalised % 60;
  const suffix = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 || 12;
  return `${hour12}:${String(minute).padStart(2, "0")} ${suffix}`;
}

export function formatSpread(minutes: number | null) {
  if (minutes === null || !Number.isFinite(minutes)) return "—";
  const rounded = Math.round(minutes);
  const hours = Math.floor(rounded / 60);
  const mins = rounded % 60;
  if (hours > 0) return `±${hours}h ${mins}m`;
  return `±${mins}m`;
}

export function formatHour(hour: number) {
  const start = hour % 12 || 12;
  const suffix = hour < 12 ? "AM" : "PM";
  return `${start} ${suffix}`;
}

export function formatHourRange(hour: number) {
  const start = hour % 12 || 12;
  const end = (hour + 1) % 12 || 12;
  const startSuffix = hour < 12 ? "AM" : "PM";
  const endSuffix = hour + 1 < 12 || hour + 1 === 24 ? "AM" : "PM";
  return `${start} ${startSuffix} to ${end} ${endSuffix}`;
}

export function formatDateKey(key: string, pattern = "MMM d") {
  try {
    return format(new Date(`${key}T12:00:00`), pattern);
  } catch {
    return key;
  }
}

export function formatShortDate(key: string) {
  return formatDateKey(key, "MMM d");
}

export function trendClass(value: number | null) {
  if (value === null) return "text-[color:var(--ink-2)]";
  return value >= 0
    ? "text-[#0b7a5a] dark:text-[#3ddc97]"
    : "text-[#b42318] dark:text-[#ff8a8a]";
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}
