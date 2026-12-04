// Dependency-free timezone helpers built on Intl. Every date key is a
// YYYY-MM-DD calendar date in the requested IANA timezone.

const MINUTE = 60_000;

export type ZonedParts = {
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

/** Returns a valid IANA timezone, falling back to UTC. Never throws. */
export function resolveTimeZone(value: string | null | undefined): string {
  const candidate = value?.trim();
  if (!candidate) return "UTC";

  try {
    formatterFor(candidate);
    return candidate;
  } catch {
    return "UTC";
  }
}

export function zonedParts(date: Date, timeZone: string): ZonedParts {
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

/** YYYY-MM-DD in the resolved zone. */
export function zonedDayKey(
  date: Date,
  tz: string | null | undefined
): string {
  const parts = zonedParts(date, resolveTimeZone(tz));
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(
    parts.day
  ).padStart(2, "0")}`;
}

/** UTC instant for local midnight of a YYYY-MM-DD key. */
export function zonedStartOfDay(
  dateKey: string,
  tz: string | null | undefined
): Date {
  const timeZone = resolveTimeZone(tz);
  const [year, month, day] = dateKey.split("-").map(Number);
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

/** Start/end instants for the zoned day containing `now`. */
export function zonedDayBounds(
  tz: string | null | undefined,
  now: Date = new Date()
): { start: Date; end: Date; dateKey: string } {
  const timeZone = resolveTimeZone(tz);
  const dateKey = zonedDayKey(now, timeZone);
  const start = zonedStartOfDay(dateKey, timeZone);
  const end = zonedStartOfDay(addZonedDays(dateKey, 1), timeZone);

  return { start, end, dateKey };
}

/** Pure calendar-key arithmetic (YYYY-MM-DD), no server-local Date math. */
export function addZonedDays(dateKey: string, amount: number): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + amount);

  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(
    2,
    "0"
  )}-${String(date.getUTCDate()).padStart(2, "0")}`;
}
