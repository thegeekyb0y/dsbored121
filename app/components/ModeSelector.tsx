"use client";

import { FlameIcon, HourglassIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface ModeSelectorProps {
  mode: "focus" | "pomodoro";
  onModeChange: (mode: "focus" | "pomodoro") => void;
  disabled?: boolean;
}

const OPTIONS = [
  { value: "focus", label: "Focus", Icon: FlameIcon },
  { value: "pomodoro", label: "Pomodoro", Icon: HourglassIcon },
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
      className="inline-flex items-center gap-1 rounded-pill bg-tint p-1"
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
              "inline-flex h-8 items-center gap-1.5 rounded-pill px-3 text-12 font-medium transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed",
              active
                ? "bg-card text-ink shadow-card dark:shadow-none"
                : "text-ink-3 hover:text-ink",
              disabled && !active && "opacity-50 hover:text-ink-3"
            )}
          >
            <Icon className="size-3.5" aria-hidden="true" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
