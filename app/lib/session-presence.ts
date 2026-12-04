/** A live row older than this is treated as abandoned, not active. */
export const ACTIVE_SESSION_MAX_AGE_MS = 12 * 60 * 60 * 1000;

/**
 * Fresh means a valid start timestamp with an age inside the presence window.
 * Missing or unparseable timestamps are never fresh.
 */
export function isActiveSessionFresh(
  startedAt: Date | string | null | undefined,
  now: Date = new Date()
): boolean {
  if (!startedAt) return false;

  const started =
    startedAt instanceof Date ? startedAt : new Date(startedAt);
  const startedMs = started.getTime();
  if (!Number.isFinite(startedMs)) return false;

  return now.getTime() - startedMs <= ACTIVE_SESSION_MAX_AGE_MS;
}
