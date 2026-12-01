"use client";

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
  return (
    <div
      role="group"
      aria-label="Timer mode"
      className="inline-flex items-center gap-1 rounded-pill bg-[color:var(--tint)] p-1 dark:bg-white/10"
    >
      {OPTIONS.map(({ value, label }) => {
        const active = mode === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            disabled={disabled}
            onClick={() => onModeChange(value)}
            className={cn(
              "inline-flex h-9 items-center rounded-pill px-5 text-14 font-medium transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed",
              active
                ? "bg-[color:var(--accent)] text-white"
                : "text-ink-2 hover:text-ink dark:text-white/80 dark:hover:text-white",
              disabled && !active && "opacity-50 hover:text-ink-2 dark:hover:text-white/80"
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
