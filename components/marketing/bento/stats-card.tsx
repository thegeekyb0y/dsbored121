"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { Clock3 } from "lucide-react";

import { BentoCard } from "@/components/marketing/bento/bento-card";

const SERIES = [
  { label: "Mon 12", minutes: 45 },
  { label: "Tue 13", minutes: 96 },
  { label: "Wed 14", minutes: 72 },
  { label: "Thu 15", minutes: 152 },
  { label: "Fri 16", minutes: 84 },
  { label: "Sat 17", minutes: 60 },
  { label: "Sun 18", minutes: 176 },
  { label: "Mon 19", minutes: 128 },
  { label: "Tue 20", minutes: 92 },
  { label: "Wed 21", minutes: 62 },
  { label: "Thu 22", minutes: 118 },
  { label: "Fri 23", minutes: 140 },
  { label: "Sat 24", minutes: 74 },
  { label: "Sun 25", minutes: 132 },
];

const HEAT = [
  0, 1, 2, 1, 3, 2, 0, 2, 3, 1, 0, 2, 1, 3, 1, 2, 3, 2, 1, 0, 3, 2, 1, 3, 2,
  1, 0, 2, 3, 1, 2, 2, 3, 1, 3,
];

const SPLIT = [
  { subject: "Physics", pct: 46, tint: "var(--bento-teal)" },
  { subject: "Calculus", pct: 32, tint: "var(--bento-blue)" },
];

const WIDTH = 600;
const HEIGHT = 120;
const PAD_X = 8;
const PAD_Y = 12;
const MAX_MINUTES = 200;

const POINTS = SERIES.map((entry, index) => ({
  ...entry,
  x: PAD_X + (index * (WIDTH - PAD_X * 2)) / (SERIES.length - 1),
  y: HEIGHT - PAD_Y - (entry.minutes / MAX_MINUTES) * (HEIGHT - PAD_Y * 2),
}));

const LINE = POINTS.map(
  (point, index) =>
    `${index === 0 ? "M" : "L"}${point.x.toFixed(1)},${point.y.toFixed(1)}`
).join(" ");

const AREA = `${LINE} L${POINTS[POINTS.length - 1].x},${HEIGHT} L${POINTS[0].x},${HEIGHT} Z`;

function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return hours > 0 ? `${hours}h ${rest}m` : `${rest}m`;
}

export function StatsCard({ className }: { className?: string }) {
  const [active, setActive] = useState<number | null>(null);
  const gradientId = useId();

  const updateFromPointer = (clientX: number, element: HTMLElement) => {
    const rect = element.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    setActive(Math.round(ratio * (SERIES.length - 1)));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = SERIES.length - 1;

    if (event.key === "ArrowRight") {
      event.preventDefault();
      setActive((index) => Math.min(last, (index ?? last) + 1));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      setActive((index) => Math.max(0, (index ?? 0) - 1));
    } else if (event.key === "Home") {
      event.preventDefault();
      setActive(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActive(last);
    }
  };

  const activePoint = active !== null ? POINTS[active] : null;
  const xPct = activePoint ? (activePoint.x / WIDTH) * 100 : 0;
  const yPct = activePoint ? (activePoint.y / HEIGHT) * 100 : 0;

  return (
    <BentoCard
      accent="var(--bento-blue)"
      label="04 — Stats"
      title="The week, without a spreadsheet"
      body="Daily bars, a 35-day heatmap and a subject split, all from sessions you already tracked."
      className={className}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-label text-bento-ink">
            This week{" "}
            <span className="font-mono text-mono text-bento-ink-2">
              816 minutes focused
            </span>
          </p>
        </div>
        <span className="rounded-full bg-[#eafaf1] px-2.5 py-1 text-mono text-[#2f7a52]">
          +18%
        </span>
      </div>

      <div
        role="img"
        aria-label="Study minutes over the last 14 days. Peaks at 2 hours 56 minutes on Sunday 18."
        tabIndex={0}
        onPointerMove={(event) =>
          updateFromPointer(event.clientX, event.currentTarget)
        }
        onPointerDown={(event) =>
          updateFromPointer(event.clientX, event.currentTarget)
        }
        onPointerLeave={() => setActive(null)}
        onFocus={() => setActive((index) => index ?? SERIES.length - 1)}
        onBlur={() => setActive(null)}
        onKeyDown={onKeyDown}
        className="relative mt-3 h-28 w-full rounded-xl outline-none focus-visible:shadow-focus"
      >
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="var(--bento-blue)"
                stopOpacity="0.22"
              />
              <stop
                offset="100%"
                stopColor="var(--bento-blue)"
                stopOpacity="0"
              />
            </linearGradient>
          </defs>

          {[0.25, 0.5, 0.75].map((ratio) => (
            <line
              key={ratio}
              x1="0"
              x2={WIDTH}
              y1={HEIGHT * ratio}
              y2={HEIGHT * ratio}
              stroke="rgb(10 37 64 / 0.06)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}

          <path d={AREA} fill={`url(#${gradientId})`} />
          <path
            d={LINE}
            fill="none"
            stroke="var(--bento-blue)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {activePoint ? (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-px bg-[color:rgb(10_37_64_/_0.2)]"
              style={{ left: `${xPct}%` }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-bento-blue"
              style={{ left: `${xPct}%`, top: `${yPct}%` }}
            />
            <div
              className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[150%] whitespace-nowrap rounded-lg border border-bento-line bg-white px-2 py-1 text-mono text-bento-ink"
              style={{
                left: `${Math.min(86, Math.max(14, xPct))}%`,
                top: `${yPct}%`,
              }}
            >
              {activePoint.label}
              <span className="ml-1.5 font-mono text-bento-ink-2">
                {formatMinutes(activePoint.minutes)}
              </span>
            </div>
          </>
        ) : null}
      </div>

      <div className="mt-4 grid flex-1 gap-3 sm:grid-cols-[12rem_1fr] sm:items-end">
        <div className="max-w-[12rem]">
          <div className="flex items-center justify-between text-mono text-bento-ink-2">
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="size-3.5" aria-hidden="true" /> Last 5 weeks
            </span>
            <span>35 days</span>
          </div>
          <div className="mt-2 grid grid-cols-7 gap-1.5" aria-hidden="true">
            {HEAT.map((level, index) => (
              <span
                key={index}
                className="aspect-square rounded-[4px]"
                style={{
                  backgroundColor:
                    level === 0
                      ? "#eef4fb"
                      : `color-mix(in oklab, var(--bento-blue) ${
                          16 + level * 22
                        }%, white)`,
                }}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-[#eaf3ff] px-3 py-2">
            <p className="text-mono text-bento-ink-2">Best day</p>
            <p className="mt-0.5 font-mono text-title font-semibold text-bento-blue tabular-nums">
              2h 56m
            </p>
          </div>
          <div className="rounded-xl bg-[#eafaf1] px-3 py-2">
            <p className="text-mono text-bento-ink-2">Sessions</p>
            <p className="mt-0.5 font-mono text-title font-semibold text-[#2f7a52] tabular-nums">
              24
            </p>
          </div>
          {SPLIT.map((item) => (
            <div
              key={item.subject}
              className="rounded-xl border border-bento-line bg-white px-3 py-2"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-mono text-bento-ink-2">
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: item.tint }}
                  />
                  {item.subject}
                </span>
                <span className="font-mono text-mono tabular-nums text-bento-ink">
                  {item.pct}%
                </span>
              </div>
              <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-[#e6eef7]">
                <span
                  className="block h-full rounded-full"
                  style={{
                    width: `${item.pct}%`,
                    backgroundColor: item.tint,
                  }}
                />
              </span>
            </div>
          ))}
        </div>
      </div>
    </BentoCard>
  );
}
