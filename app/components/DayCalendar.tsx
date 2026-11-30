"use client";

import { useEffect, useState } from "react";

const START_HOUR = 8;
const END_HOUR = 21;
const HOUR_HEIGHT = 52;

function formatHour(hour: number) {
  const suffix = hour >= 12 ? "PM" : "AM";
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display} ${suffix}`;
}

/**
 * Frame for the day timeline. Session blocks, the now line and the real
 * week view land in the calendar step; the shell reserves the column and
 * keeps the spacing honest in the meantime.
 */
export function DayCalendar() {
  const [dateLabel, setDateLabel] = useState("");

  useEffect(() => {
    // Deferred so the effect body does not set state synchronously.
    const id = setTimeout(() => {
      setDateLabel(
        new Date().toLocaleDateString("en-US", {
          weekday: "short",
          day: "numeric",
          month: "short",
        })
      );
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const hours = Array.from(
    { length: END_HOUR - START_HOUR },
    (_, index) => START_HOUR + index
  );

  return (
    <div className="rounded-[28px] bg-card p-8 text-ink shadow-card dark:border dark:border-white/6 dark:shadow-none">
      <header>
        <p className="text-12 uppercase tracking-[0.14em] text-ink-3">Today</p>
        <h2 className="mt-2 text-20 font-semibold text-ink">
          {dateLabel || "\u00a0"}
        </h2>
      </header>

      <div className="mt-5 inline-flex items-center gap-1 rounded-pill bg-tint p-1 text-12">
        <button
          type="button"
          aria-pressed="true"
          className="rounded-pill border border-[color:var(--hairline)] bg-card px-3 py-1 font-medium text-ink"
        >
          Day
        </button>
        <button
          type="button"
          aria-pressed="false"
          className="rounded-pill px-3 py-1 text-ink-3 transition-colors duration-[var(--duration-ui)] hover:text-ink focus-visible:outline-none focus-visible:shadow-focus"
        >
          Week
        </button>
      </div>

      <div
        className="mt-6 max-h-[468px] overflow-y-auto pb-0 pr-1 pt-2"
        aria-hidden="true"
      >
        {hours.map((hour) => (
          <div
            key={hour}
            className="relative flex items-start"
            style={{ height: HOUR_HEIGHT }}
          >
            <span className="w-11 shrink-0 -translate-y-1 font-mono text-[10px] leading-none text-ink-3">
              {formatHour(hour)}
            </span>
            <span className="ml-2 mt-0.5 h-px flex-1 bg-hairline" />
          </div>
        ))}
      </div>
    </div>
  );
}
