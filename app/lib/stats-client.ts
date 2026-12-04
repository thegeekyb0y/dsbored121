"use client";

import type { StatsPayload } from "@/app/lib/stats";

let cached: { at: number; data: StatsPayload } | null = null;
let inflight: Promise<StatsPayload> | null = null;
// Bumped on clear: responses that were already in flight for the previous user
// must not repopulate the cache.
let generation = 0;

const TTL_MS = 15_000;

/**
 * One request per page load for every card that needs stats. The rail and the
 * nav streak chip share it, so adding a widget does not add a fetch.
 */
export async function getStats(): Promise<StatsPayload> {
  if (cached && Date.now() - cached.at < TTL_MS) return cached.data;

  const requestGeneration = generation;

  if (!inflight) {
    const request = fetch("/api/sessions/stats")
      .then((response) => (response.ok ? response.json() : {}))
      .catch(() => ({}))
      .finally(() => {
        if (inflight === request) inflight = null;
      });
    inflight = request;
  }

  const data = (await inflight) as StatsPayload;
  if (generation === requestGeneration) {
    cached = { at: Date.now(), data };
  }
  return data;
}

export function invalidateStats() {
  clearStatsCache();
}

/** Drops the stats cache and invalidates any request still in flight. */
export function clearStatsCache() {
  cached = null;
  inflight = null;
  generation += 1;
}
