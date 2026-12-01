"use client";

import { useSyncExternalStore } from "react";

/**
 * One second-aligned ticker shared by every live timer on the page. A room
 * with 40 active members used to run 40 intervals; now it runs one.
 */
let current = Date.now();
let timer: number | null = null;
const listeners = new Set<() => void>();

function schedule() {
  if (typeof window === "undefined") return;
  if (timer !== null) window.clearTimeout(timer);
  const delay = 1000 - (Date.now() % 1000);
  timer = window.setTimeout(() => {
    timer = null;
    current = Date.now();
    listeners.forEach((listener) => listener());
    if (listeners.size > 0) schedule();
  }, delay);
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  if (listeners.size === 1) {
    current = Date.now();
    schedule();
    document.addEventListener("visibilitychange", onVisible);
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      if (timer !== null) window.clearTimeout(timer);
      timer = null;
      document.removeEventListener("visibilitychange", onVisible);
    }
  };
}

function onVisible() {
  if (document.hidden) return;
  current = Date.now();
  listeners.forEach((listener) => listener());
  if (listeners.size > 0) schedule();
}

function getSnapshot() {
  return current;
}

function getServerSnapshot() {
  return Date.now();
}

export function useNow(): number {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
