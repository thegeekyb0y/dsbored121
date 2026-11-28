"use client";

import { FlameIcon, HourglassIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface ModeSelectorProps {
  mode: "focus" | "pomodoro";
  onModeChange: (mode: "focus" | "pomodoro") => void;
}

const OPTIONS = [
  { value: "focus", label: "Focus mode", Icon: FlameIcon },
  { value: "pomodoro", label: "Pomodoro", Icon: HourglassIcon },
] as const;

export default function ModeSelector({
  mode,
  onModeChange,
}: ModeSelectorProps) {
  return (
    <div
      role="group"
      aria-label="Timer mode"
      className="inline-flex items-center gap-1 rounded-pill border border-line bg-surface-2 p-1"
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const active = mode === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            onClick={() => onModeChange(value)}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-pill px-4 text-label font-medium transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus",
              active
                ? "bg-surface text-text shadow-card"
                : "text-text-2 hover:text-text"
            )}
          >
            <Icon className="size-4" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
