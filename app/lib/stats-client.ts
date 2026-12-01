"use client";

import type { StatsPayload } from "@/app/lib/stats";

let cached: { at: number; data: StatsPayload } | null = null;
let inflight: Promise<StatsPayload> | null = null;

const TTL_MS = 15_000;

/**
 * One request per page load for every card that needs stats. The rail and the
 * nav streak chip share it, so adding a widget does not add a fetch.
 */
export async function getStats(): Promise<StatsPayload> {
  if (cached && Date.now() - cached.at < TTL_MS) return cached.data;

  if (!inflight) {
    inflight = fetch("/api/sessions/stats")
      .then((response) => (response.ok ? response.json() : {}))
      .catch(() => ({}))
      .finally(() => {
        inflight = null;
      });
  }

  const data = (await inflight) as StatsPayload;
  cached = { at: Date.now(), data };
  return data;
}

export function invalidateStats() {
  cached = null;
}
