/**
 * A reload ends the running session: the page writes a handoff marker just
 * before it unloads, and the next load reads it to suppress the restore and
 * tell the user what happened. sessionStorage is per-tab, so it survives a
 * reload and disappears when the tab is closed.
 */
export type SessionHandoff = {
  /** Elapsed seconds the timer was showing, for the message. */
  elapsed: number;
  /** When the server session started, used to avoid touching a newer one. */
  startedAt: number | null;
  /** Written at unload; stale markers are ignored. */
  at: number;
};

const KEY = "kraked.session.handoff";
const MAX_AGE_MS = 30_000;

// Read once per page load: survives a StrictMode remount without reading the
// (already removed) storage item twice.
let pending: SessionHandoff | null | undefined;

export function markSessionHandoff(elapsed: number, startedAt: number | null) {
  if (typeof window === "undefined") return;

  try {
    sessionStorage.setItem(
      KEY,
      JSON.stringify({
        elapsed: Math.max(0, Math.round(elapsed)),
        startedAt,
        at: Date.now(),
      } satisfies SessionHandoff)
    );
  } catch {
    // Private mode can refuse storage; the save itself is unaffected.
  }
}

export function takeSessionHandoff(): SessionHandoff | null {
  if (pending !== undefined) return pending;
  pending = null;
  if (typeof window === "undefined") return null;

  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    sessionStorage.removeItem(KEY);

    const parsed = JSON.parse(raw) as Partial<SessionHandoff>;
    if (
      typeof parsed.elapsed !== "number" ||
      typeof parsed.at !== "number" ||
      Date.now() - parsed.at > MAX_AGE_MS
    ) {
      return null;
    }

    pending = {
      elapsed: parsed.elapsed,
      startedAt: typeof parsed.startedAt === "number" ? parsed.startedAt : null,
      at: parsed.at,
    };
    return pending;
  } catch {
    return null;
  }
}

export function clearSessionHandoff() {
  pending = null;
}
