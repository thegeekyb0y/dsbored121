"use client";

import { Check, ChevronDown } from "kubai-icons-react/line";

import { POMODORO_PRESETS } from "@/app/lib/pomodoro";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface PomodoroPresetProps {
  minutes: number;
  onChange: (minutes: number) => void;
  disabled?: boolean;
}

export function PomodoroPreset({
  minutes,
  onChange,
  disabled = false,
}: PomodoroPresetProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          aria-label={`Pomodoro length: ${minutes} minutes`}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-pill border border-[color:var(--line)] bg-[color:var(--surface-2)] px-3.5 text-14 font-medium text-[color:var(--ink-2)] transition-colors duration-[var(--duration-ui)] hover:text-[color:var(--ink)] focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-50"
        >
          {minutes} min
          <ChevronDown className="size-3.5" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        className="w-56 border-[color:var(--hairline)] bg-[color:var(--card)]"
      >
        <DropdownMenuLabel className="text-ink-3">
          Pomodoro length
        </DropdownMenuLabel>
        {POMODORO_PRESETS.map((preset) => {
          const active = preset.minutes === minutes;
          return (
            <DropdownMenuItem
              key={preset.minutes}
              onSelect={() => onChange(preset.minutes)}
              className={cn(
                "justify-between text-ink-2 data-[highlighted]:bg-[color:var(--tint)] data-[highlighted]:text-ink",
                active && "text-ink"
              )}
            >
              <span className="flex items-center gap-2">
                <span className="font-medium">{preset.label}</span>
                <span className="text-mono text-ink-3">{preset.minutes} min</span>
              </span>
              {active ? (
                <Check
                  className="size-3.5 text-[color:var(--accent)]"
                  aria-hidden="true"
                />
              ) : null}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
