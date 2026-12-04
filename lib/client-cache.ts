type Entry = { at: number; data: unknown };

const store = new Map<string, Entry>();
const inflight = new Map<string, Promise<unknown>>();
// Bumped on invalidation: a response that was already in flight when the data
// changed must not repopulate the cache with the stale value.
const epochs = new Map<string, number>();
// Bumped when the whole cache is cleared (sign-in/sign-out): responses still in
// flight for the previous user must not repopulate the fresh cache.
let generation = 0;

const MAX_RETRY_SECONDS = 10;

/** GETs JSON, retrying once when the rate limiter asks us to. */
async function fetchJson(url: string): Promise<unknown> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await fetch(url);
    if (response.ok) return response.json();

    if (response.status === 429 && attempt === 0) {
      const header = Number(response.headers.get("retry-after"));
      const seconds =
        Number.isFinite(header) && header > 0
          ? Math.min(header, MAX_RETRY_SECONDS)
          : 2;
      await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
      continue;
    }

    return null;
  }

  return null;
}

/**
 * Tiny client-side cache for repeat GETs (the avatar menus, the timer and the
 * calendar all ask for the same things). Deduplicates in-flight requests and
 * keeps the last response for `ttlMs`.
 */
export async function cachedJson<T>(
  key: string,
  url: string,
  ttlMs = 15_000
): Promise<T | null> {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.data as T;

  const pending = inflight.get(key);
  if (pending) return (await pending) as T | null;

  const epoch = epochs.get(key) ?? 0;
  const requestGeneration = generation;

  const request = fetchJson(url)
    .catch(() => null)
    .then((data) => {
      if (
        data !== null &&
        generation === requestGeneration &&
        (epochs.get(key) ?? 0) === epoch
      ) {
        store.set(key, { at: Date.now(), data });
      }
      if (inflight.get(key) === request) inflight.delete(key);
      return data;
    });

  inflight.set(key, request);
  return (await request) as T | null;
}

export function invalidateCache(key: string) {
  store.delete(key);
  inflight.delete(key);
  epochs.set(key, (epochs.get(key) ?? 0) + 1);
}

/** Drops every cached response and throws away requests already in flight. */
export function clearClientCache() {
  store.clear();
  inflight.clear();
  epochs.clear();
  generation += 1;
}

/** Reads a cached entry without treating a miss as a request. */
export function peekCache<T>(key: string, ttlMs = 15_000): T | null {
  const hit = store.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > ttlMs) return null;
  return hit.data as T;
}

/** Seeds the cache from a response the caller fetched itself. */
export function writeCache(key: string, data: unknown) {
  store.set(key, { at: Date.now(), data });
}
