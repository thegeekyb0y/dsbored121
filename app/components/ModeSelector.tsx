"use client";

import { SlidingPill } from "@/components/ui/sliding-pill";
import { useSlidingPill } from "@/lib/use-sliding-pill";
import { cn } from "@/lib/utils";

interface ModeSelectorProps {
  mode: "focus" | "pomodoro";
  onModeChange: (mode: "focus" | "pomodoro") => void;
  disabled?: boolean;
}

const OPTIONS = [
  { value: "focus", label: "Focus" },
  { value: "pomodoro", label: "Pomodoro" },
] as const;

export default function ModeSelector({
  mode,
  onModeChange,
  disabled = false,
}: ModeSelectorProps) {
  const { containerRef, pill } = useSlidingPill(mode);
  return (
    <div
      role="group"
      aria-label="Timer mode"
      ref={containerRef}
      className="segment-track relative inline-flex items-center gap-1 rounded-pill p-1"
    >
      <SlidingPill pill={pill} />
      {OPTIONS.map(({ value, label }) => {
        const active = mode === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            disabled={disabled}
            data-active={active}
            onClick={() => onModeChange(value)}
            className={`relative z-10 inline-flex h-9 items-center rounded-pill px-5 text-14 font-medium transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed ${cn(
              active ? "text-white" : "text-ink-2 hover:text-ink",
              disabled && !active && "opacity-50"
            )}`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
