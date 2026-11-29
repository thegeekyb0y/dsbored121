"use client";

import { useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "kubai-icons-react/line";

import { cn } from "@/lib/utils";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

type CalendarProps = {
  value?: Date | null;
  onSelect: (date: Date | null) => void;
  initialMonth?: Date;
};

export function Calendar({ value, onSelect, initialMonth }: CalendarProps) {
  const [month, setMonth] = useState(() => startOfMonth(initialMonth ?? value ?? new Date()));

  const days = eachDayOfInterval({
    start: startOfWeek(month, { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  });

  return (
    <div className="w-64">
      <div className="flex items-center justify-between px-1 pb-2">
        <button
          type="button"
          onClick={() => setMonth((current) => subMonths(current, 1))}
          aria-label="Previous month"
          className="inline-flex size-8 items-center justify-center rounded-card text-text-2 transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <p className="text-label font-medium text-text">
          {format(month, "MMMM yyyy")}
        </p>
        <button
          type="button"
          onClick={() => setMonth((current) => addMonths(current, 1))}
          aria-label="Next month"
          className="inline-flex size-8 items-center justify-center rounded-card text-text-2 transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 px-1">
        {WEEKDAYS.map((label, index) => (
          <span
            key={`${label}-${index}`}
            className="flex h-6 items-center justify-center text-mono text-text-3"
          >
            {label}
          </span>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {days.map((day) => {
          const selected = value ? isSameDay(day, value) : false;
          const outside = !isSameMonth(day, month);

          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => onSelect(day)}
              aria-label={format(day, "PPPP")}
              aria-pressed={selected}
              className={cn(
                "flex size-8 items-center justify-center rounded-card text-mono transition-colors focus-visible:outline-none focus-visible:shadow-focus",
                selected
                  ? "bg-accent-brand font-semibold text-white"
                  : "text-text-2 hover:bg-surface-2 hover:text-text",
                outside && !selected && "text-text-3/60",
                !selected && isToday(day) && "ring-1 ring-accent-brand/50"
              )}
            >
              {format(day, "d")}
            </button>
          );
        })}
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-line px-1 pt-2">
        <button
          type="button"
          onClick={() => {
            const today = new Date();
            setMonth(startOfMonth(today));
            onSelect(today);
          }}
          className="text-mono text-text-2 transition-colors hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
        >
          Today
        </button>
        <button
          type="button"
          onClick={() => onSelect(null)}
          className="text-mono text-text-2 transition-colors hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
