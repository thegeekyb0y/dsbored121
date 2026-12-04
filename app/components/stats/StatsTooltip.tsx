"use client";

import { useCallback, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";

interface TooltipState {
  x: number;
  y: number;
  placement: "top" | "bottom";
  content: ReactNode;
}

export function useStatsTooltip() {
  const [tip, setTip] = useState<TooltipState | null>(null);

  const hide = useCallback(() => setTip(null), []);

  const show = useCallback((element: Element, content: ReactNode) => {
    if (typeof window === "undefined") return;
    const rect = element.getBoundingClientRect();
    const half = 140;
    const x = Math.min(
      Math.max(rect.left + rect.width / 2, half + 12),
      window.innerWidth - half - 12
    );
    const placeBelow = rect.top < 94;
    const y = placeBelow ? rect.bottom + 10 : rect.top - 10;
    setTip({
      x,
      y,
      placement: placeBelow ? "bottom" : "top",
      content,
    });
  }, []);

  const bind = useCallback(
    (content: ReactNode) => ({
      onPointerEnter: (event: React.PointerEvent) =>
        show(event.currentTarget, content),
      onPointerLeave: hide,
      onFocus: (event: React.FocusEvent) => show(event.currentTarget, content),
      onBlur: hide,
      onClick: (event: React.MouseEvent) => show(event.currentTarget, content),
      onKeyDown: (event: React.KeyboardEvent) => {
        if (event.key === "Escape") hide();
      },
    }),
    [hide, show]
  );

  return { tip, show, hide, bind };
}

export function StatsTooltip({ tip }: { tip: TooltipState | null }) {
  if (!tip || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="tooltip"
      className={cn(
        "stats-tooltip pointer-events-none fixed z-[100] w-max max-w-[280px] rounded-[12px] border px-3 py-2 text-12 shadow-[0_14px_36px_-14px_rgba(4,16,28,0.6)] backdrop-blur-md",
        "border-white/10 bg-[#08233d] text-white",
        "dark:border-black/10 dark:bg-white dark:text-[#08233d]"
      )}
      style={{
        left: tip.x,
        top: tip.y,
        transform:
          tip.placement === "top"
            ? "translate(-50%, -100%)"
            : "translate(-50%, 0)",
      }}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute left-1/2 size-2 -translate-x-1/2 rotate-45 border",
          tip.placement === "top"
            ? "-bottom-1 border-l-0 border-t-0 border-white/10 bg-[#08233d] dark:border-black/10 dark:bg-white"
            : "-top-1 border-b-0 border-r-0 border-white/10 bg-[#08233d] dark:border-black/10 dark:bg-white"
        )}
      />
      {tip.content}
    </div>,
    document.body
  );
}
