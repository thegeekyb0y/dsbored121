import type { CSSProperties } from "react";

/**
 * Where a dialog should appear to grow from. x/y are the trigger centre
 * relative to the viewport centre; scale is the trigger width divided by the
 * dialog's target width.
 */
export interface MorphOrigin {
  x: number;
  y: number;
  scale: number;
}

export function morphOriginFromElement(
  element: HTMLElement | null | undefined,
  targetWidth: number
): MorphOrigin | undefined {
  if (!element || typeof window === "undefined") return undefined;

  const rect = element.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return undefined;

  return {
    x: rect.left + rect.width / 2 - window.innerWidth / 2,
    y: rect.top + rect.height / 2 - window.innerHeight / 2,
    scale: Math.min(0.92, Math.max(0.2, rect.width / targetWidth)),
  };
}

export function morphStyle(origin?: MorphOrigin): CSSProperties | undefined {
  if (!origin) return undefined;

  return {
    "--morph-x": `${origin.x}px`,
    "--morph-y": `${origin.y}px`,
    "--morph-scale": origin.scale,
  } as CSSProperties;
}
