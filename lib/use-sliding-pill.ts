"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Keeps a sliding background pill aligned with the option marked
 * data-active="true" inside a segmented-control track.
 *
 * The track is a callback ref (rather than a plain ref) because dialogs and
 * drawers mount their content in a deferred portal. The callback re-renders the
 * hook when the track actually enters the DOM, so the first open measures.
 */
export function useSlidingPill(activeKey: string) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(
    null
  );

  const containerRef = useCallback((node: HTMLDivElement | null) => {
    setContainer(node);
  }, []);

  const measure = useCallback(() => {
    if (!container) return;

    const active = container.querySelector<HTMLElement>(
      '[data-active="true"]'
    );
    if (!active) return;

    setPill({ left: active.offsetLeft, width: active.offsetWidth });
  }, [container]);

  useIsomorphicLayoutEffect(() => {
    measure();
  }, [activeKey, container, measure]);

  useEffect(() => {
    if (!container) return;

    const observer = new ResizeObserver(measure);
    observer.observe(container);

    const active = container.querySelector<HTMLElement>(
      '[data-active="true"]'
    );
    if (active) observer.observe(active);

    window.addEventListener("resize", measure);
    void document.fonts?.ready.then(measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [activeKey, container, measure]);

  return { containerRef, pill };
}
