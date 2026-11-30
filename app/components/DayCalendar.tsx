import { LayoutGrid } from "kubai-icons-react/line";

const START_HOUR = 9;
const END_HOUR = 22;
const HOUR_HEIGHT = 56;

function formatHour(hour: number) {
  const suffix = hour >= 12 ? "PM" : "AM";
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display} ${suffix}`;
}

/**
 * Shell for the day timeline. The real session blocks, now line and drawer
 * behaviour land in a later step; this reserves the column and keeps the
 * spacing honest.
 */
export function DayCalendar() {
  const hours = Array.from(
    { length: END_HOUR - START_HOUR },
    (_, index) => START_HOUR + index
  );

  return (
    <div className="rounded-[28px] bg-card p-8 text-ink shadow-card dark:border dark:border-white/6 dark:shadow-none">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-20 font-semibold text-ink">Mon, 11/30</h2>
          <p className="mt-2 text-14 text-ink-3">5h 54m tracked</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded-full px-2 py-1 text-12 font-medium text-accent transition-colors hover:bg-tint focus-visible:outline-none focus-visible:shadow-focus"
          >
            Today
          </button>
          <span
            aria-hidden="true"
            className="inline-flex size-8 items-center justify-center rounded-full bg-tint text-ink-2"
          >
            <LayoutGrid className="size-4" />
          </span>
        </div>
      </div>

      <div className="mt-4 inline-flex rounded-full bg-tint p-1 text-12">
        <button
          type="button"
          className="rounded-full bg-card px-3 py-1 font-medium text-ink"
        >
          Day
        </button>
        <button type="button" className="px-3 py-1 text-ink-2">
          Week
        </button>
      </div>

      <div className="mt-6" aria-hidden="true">
        {hours.map((hour) => (
          <div
            key={hour}
            className="relative flex items-start"
            style={{ height: HOUR_HEIGHT }}
          >
            <span className="w-12 shrink-0 -translate-y-1 font-mono text-[10px] text-ink-3">
              {formatHour(hour)}
            </span>
            <span className="ml-2 h-px flex-1 bg-hairline" />
          </div>
        ))}
      </div>
    </div>
  );
}
