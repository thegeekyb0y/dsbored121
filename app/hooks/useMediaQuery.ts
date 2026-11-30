"use client";

import { useSyncExternalStore } from "react";

const subscribe = (query: string) => (callback: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
};

const getSnapshot = (query: string) => () => window.matchMedia(query).matches;
const getServerSnapshot = () => false;

/** SSR-safe media query. The server always reports false. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    subscribe(query),
    getSnapshot(query),
    getServerSnapshot
  );
}
