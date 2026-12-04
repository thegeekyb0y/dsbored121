"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import {
  RANGE_LABEL,
  STATS_RANGES,
  type StatsRange,
} from "@/app/lib/stats-range";
import { useSlidingPill } from "@/lib/use-sliding-pill";
import { cn } from "@/lib/utils";

export function StatsHeader({
  range,
  label,
  canNext,
  onRangeChange,
  onStep,
}: {
  range: StatsRange;
  label: string;
  canNext: boolean;
  onRangeChange: (range: StatsRange) => void;
  onStep: (amount: number) => void;
}) {
  const { containerRef, pill } = useSlidingPill(range);

  return (
    <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <h1 className="text-[40px] font-bold leading-none tracking-[-0.035em] text-white">
          Stats
        </h1>
        <p className="mt-2 text-14 text-white/75">
          Your study time, trends and habits.
        </p>
      </div>

      <div className="flex max-w-full flex-col gap-3 sm:flex-row sm:items-center">
        <div
          ref={containerRef}
          role="group"
          aria-label="Stats range"
          className="relative flex max-w-full items-center gap-1 overflow-x-auto rounded-pill border border-white/20 bg-white/12 p-1 backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {pill ? (
            <span
              aria-hidden="true"
              className="absolute inset-y-1 left-0 rounded-pill bg-white shadow-[0_2px_8px_rgba(4,16,28,0.25)] transition-[transform,width] duration-200 ease-out"
              style={{
                width: `${pill.width}px`,
                transform: `translateX(${pill.left}px)`,
              }}
            />
          ) : null}
          {STATS_RANGES.map((value) => {
            const active = value === range;
            return (
              <button
                key={value}
                type="button"
                data-active={active}
                aria-pressed={active}
                onClick={() => onRangeChange(value)}
                className={cn(
                  "relative z-10 shrink-0 rounded-pill px-3.5 py-2 text-14 font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_rgba(255,255,255,0.6)]",
                  active
                    ? "text-[#08233d]"
                    : "text-white/75 hover:text-white"
                )}
              >
                {RANGE_LABEL[value]}
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-0.5 rounded-pill border border-white/20 bg-white/12 p-1 text-white backdrop-blur-md">
          <button
            type="button"
            aria-label="Previous period"
            onClick={() => onStep(-1)}
            className="inline-flex size-9 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_rgba(255,255,255,0.6)]"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <span className="min-w-[112px] text-center text-14 font-medium tabular-nums sm:min-w-[132px]">
            {label}
          </span>
          <button
            type="button"
            aria-label="Next period"
            onClick={() => onStep(1)}
            disabled={!canNext}
            className="inline-flex size-9 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_rgba(255,255,255,0.6)] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
