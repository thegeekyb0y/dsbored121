"use client";

interface StatItem {
  tag: string;
  minutes: number;
  count: number;
}

interface StatsChartProps {
  data: StatItem[];
}

export default function StatsChart({ data }: StatsChartProps) {
  if (data.length === 0) {
    return (
      <p className="py-8 text-center text-body text-text-2">
        No data recorded yet. Start studying to see your progress.
      </p>
    );
  }

  const maxMinutes = Math.max(...data.map((d) => d.minutes), 1);

  return (
    <div className="flex flex-col gap-5">
      <h3 className="text-label font-medium text-text">
        This week by subject
      </h3>

      {data.map((item) => {
        const widthPercent = (item.minutes / maxMinutes) * 100;

        return (
          <div key={item.tag} className="flex flex-col gap-2">
            <div className="flex justify-between text-mono">
              <span className="text-text">{item.tag}</span>
              <span className="text-text-3">
                {item.minutes} min · {item.count}{" "}
                {item.count === 1 ? "session" : "sessions"}
              </span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-pill bg-surface-2">
              <div
                className="h-2 rounded-pill bg-accent-brand transition-[width] duration-[var(--duration-reveal)] ease-[var(--ease-expo)]"
                style={{ width: `${widthPercent}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
