"use client";

import type { StatsPagePayload } from "@/app/lib/stats";
import { currentAnchor } from "@/app/lib/stats-range";

let cached: { at: number; data: StatsPagePayload } | null = null;
let inflight: Promise<StatsPagePayload | null> | null = null;
// Bumped on clear: responses that were already in flight for the previous user
// must not repopulate the cache.
let generation = 0;

const TTL_MS = 15_000;

function resolvedTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

/**
 * One request per page load for every card that needs stats. The rail and the
 * nav streak chip share it, so adding a widget does not add a fetch.
 */
export async function getStats(): Promise<StatsPagePayload | null> {
  if (cached && Date.now() - cached.at < TTL_MS) return cached.data;

  const requestGeneration = generation;

  if (!inflight) {
    const params = new URLSearchParams({
      range: "month",
      date: currentAnchor("month"),
      tz: resolvedTimeZone(),
      threshold: "1",
    });
    const request = fetch(`/api/stats?${params.toString()}`)
      .then(async (response) => {
        if (!response.ok) return null;
        try {
          return (await response.json()) as StatsPagePayload;
        } catch {
          return null;
        }
      })
      .catch(() => null)
      .finally(() => {
        if (inflight === request) inflight = null;
      });
    inflight = request;
  }

  const data = await inflight;
  if (data && generation === requestGeneration) {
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
