"use client";

import { Flame, Hourglass } from "kubai-icons-react/line";

import { cn } from "@/lib/utils";

interface ModeSelectorProps {
  mode: "focus" | "pomodoro";
  onModeChange: (mode: "focus" | "pomodoro") => void;
  disabled?: boolean;
}

const OPTIONS = [
  { value: "focus", label: "Focus", Icon: Flame },
  { value: "pomodoro", label: "Pomodoro", Icon: Hourglass },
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
      {OPTIONS.map(({ value, label, Icon }) => {
        const active = mode === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            disabled={disabled}
            onClick={() => onModeChange(value)}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-pill px-4 text-14 font-medium transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed",
              active
                ? "bg-white text-[color:var(--accent)] shadow-[0_1px_2px_rgba(6,40,100,0.12)] dark:bg-white/20 dark:text-white dark:shadow-none"
                : "text-ink-3 hover:text-ink dark:text-white/70 dark:hover:text-white",
              disabled && !active && "opacity-50 hover:text-ink-3 dark:hover:text-white/70"
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
