"use client";

import { useCallback, useEffect, useState } from "react";

import type { StatsPagePayload } from "@/app/lib/stats";
import {
  canStepForward,
  shiftAnchor,
  type StatsRange,
} from "@/app/lib/stats-range";

const TTL_MS = 60_000;

const cache = new Map<string, { at: number; data: StatsPagePayload }>();
const inflight = new Map<string, Promise<StatsPagePayload | null>>();
// Bumped on clear: requests that were already in flight for the previous user
// must not repopulate the cache.
let generation = 0;

function urlFor(
  range: StatsRange,
  anchor: string,
  timeZone: string,
  threshold: number
) {
  const params = new URLSearchParams({
    range,
    date: anchor,
    tz: timeZone,
    threshold: String(threshold),
  });
  return `/api/stats?${params.toString()}`;
}

async function fetchStats(
  range: StatsRange,
  anchor: string,
  timeZone: string,
  threshold: number,
  signal?: AbortSignal
): Promise<StatsPagePayload | null> {
  const response = await fetch(urlFor(range, anchor, timeZone, threshold), {
    signal,
  });
  if (!response.ok) return null;
  return (await response.json()) as StatsPagePayload;
}

function readCache(key: string) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > TTL_MS) {
    cache.delete(key);
    return null;
  }
  return hit.data;
}

function prefetch(
  range: StatsRange,
  anchor: string,
  timeZone: string,
  threshold: number
) {
  const key = `${range}|${anchor}|${timeZone}|${threshold}`;
  if (readCache(key) || inflight.has(key)) return;

  const requestGeneration = generation;
  const request = fetchStats(range, anchor, timeZone, threshold)
    .then((data) => {
      if (data && generation === requestGeneration) {
        cache.set(key, { at: Date.now(), data });
      }
      return data;
    })
    .catch(() => null)
    .finally(() => {
      if (inflight.get(key) === request) inflight.delete(key);
    });

  inflight.set(key, request);
}

/** Drops the stats page cache and invalidates any request still in flight. */
export function clearStatsQueryCache() {
  cache.clear();
  inflight.clear();
  generation += 1;
}

export function useStatsQuery(
  range: StatsRange,
  anchor: string,
  thresholdHours: number,
  enabled = true
) {
  const [timeZone, setTimeZone] = useState<string | null>(null);
  const [data, setData] = useState<StatsPagePayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    try {
      setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
    } catch {
      setTimeZone("UTC");
    }
  }, []);

  const key =
    timeZone === null
      ? null
      : `${range}|${anchor}|${timeZone}|${thresholdHours}`;

  useEffect(() => {
    if (!enabled || !key || timeZone === null) return;

    const cached = readCache(key);
    if (cached) {
      setData(cached);
      setError(null);
      setLoading(false);
      setFetching(false);
      prefetch(
        range,
        shiftAnchor(range, anchor, -1),
        timeZone,
        thresholdHours
      );
      if (canStepForward(range, anchor)) {
        prefetch(
          range,
          shiftAnchor(range, anchor, 1),
          timeZone,
          thresholdHours
        );
      }
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    const requestGeneration = generation;
    setError(null);
    setLoading((current) => (data ? current : true));
    setFetching(true);

    fetchStats(range, anchor, timeZone, thresholdHours, controller.signal)
      .then((result) => {
        if (cancelled || generation !== requestGeneration) return;
        if (!result) {
          setError("Could not load your stats.");
          return;
        }
        cache.set(key, { at: Date.now(), data: result });
        setData(result);
        prefetch(
          range,
          shiftAnchor(range, anchor, -1),
          timeZone,
          thresholdHours
        );
        if (canStepForward(range, anchor)) {
          prefetch(
            range,
            shiftAnchor(range, anchor, 1),
            timeZone,
            thresholdHours
          );
        }
      })
      .catch((reason) => {
        if (
          cancelled ||
          generation !== requestGeneration ||
          reason?.name === "AbortError"
        ) {
          return;
        }
        setError("Could not load your stats.");
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
        setFetching(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
    // `data` intentionally stays out: it is used only to keep the old cards
    // while a new key loads, not to re-run the request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchor, enabled, key, nonce, range, thresholdHours, timeZone]);

  useEffect(() => {
    if (!enabled) return;
    const onSessionChanged = () => {
      clearStatsQueryCache();
      setNonce((value) => value + 1);
    };
    window.addEventListener("kraked:session-changed", onSessionChanged);
    return () =>
      window.removeEventListener("kraked:session-changed", onSessionChanged);
  }, [enabled]);

  const retry = useCallback(() => {
    if (key) cache.delete(key);
    setNonce((value) => value + 1);
  }, [key]);

  return { data, error, loading, fetching, retry, timeZone };
}
