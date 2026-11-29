"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Check, Copy, Pause, Play, Users } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { cn } from "@/lib/utils";

function StepCard({
  index,
  title,
  body,
  children,
}: {
  index: number;
  title: string;
  body: string;
  children: ReactNode;
}) {
  return (
    <div className="group flex h-full flex-col gap-3 rounded-panel border border-[#d8e6f5] bg-white p-6 transition-colors duration-[var(--duration-ui)] hover:border-[#0b6bd0]/40">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-title font-semibold text-[#0a2540]">{title}</h3>
        <span className="font-mono text-mono text-[#557392]">0{index}</span>
      </div>
      <p className="text-body text-[#557392]">{body}</p>
      <div className="pt-2">{children}</div>
    </div>
  );
}

function RoomDemo() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText("ISO123");
    } catch {
      // Clipboard can be blocked; the visual confirmation is still useful.
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="rounded-xl border border-[#dbe8f6] bg-[#f2f8ff] p-3">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-lg tracking-[0.18em] text-[#0a2540]">
          ISO123
        </span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#c9dcf0] bg-white px-2.5 py-1 text-mono text-[#0b5cb0] transition-colors duration-200 hover:border-[#0b6bd0]/50 focus-visible:outline-none focus-visible:shadow-focus"
        >
          {copied ? (
            <Check className="size-3" aria-hidden="true" />
          ) : (
            <Copy className="size-3" aria-hidden="true" />
          )}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="mt-2 inline-flex items-center gap-1.5 text-mono text-[#557392]">
        <Users className="size-3.5" aria-hidden="true" />
        3 studying now
      </p>
    </div>
  );
}

function TimerDemo() {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="rounded-xl border border-[#dbe8f6] bg-[#f2f8ff] p-3">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-lg tabular-nums text-[#0a2540]">
          {mm}:{ss}
        </span>
        <button
          type="button"
          onClick={() => setRunning((value) => !value)}
          aria-pressed={running}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#0b6bd0] px-2.5 py-1 text-mono font-medium text-white transition-colors duration-200 hover:bg-[#0a5cb4] focus-visible:outline-none focus-visible:shadow-focus"
        >
          {running ? (
            <Pause className="size-3 fill-current" aria-hidden="true" />
          ) : (
            <Play className="size-3 fill-current" aria-hidden="true" />
          )}
          {running ? "Pause" : "Start"}
        </button>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
        <span
          className="block h-full rounded-full bg-[#0b6bd0] transition-[width] duration-500 ease-linear"
          style={{ width: `${(seconds % 1500) / 15}%` }}
        />
      </div>
      <p className="mt-2 text-mono text-[#557392]">Focus mode · Physics</p>
    </div>
  );
}

const WEEK = [
  { day: "M", minutes: 96 },
  { day: "T", minutes: 152 },
  { day: "W", minutes: 84 },
  { day: "T", minutes: 176 },
  { day: "F", minutes: 128 },
  { day: "S", minutes: 62 },
  { day: "S", minutes: 118 },
];

function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return hours > 0 ? `${hours}h ${rest}m` : `${rest}m`;
}

function WeekDemo() {
  const [active, setActive] = useState(3);
  const max = 200;

  return (
    <div className="rounded-xl border border-[#dbe8f6] bg-[#f2f8ff] p-3">
      <div className="flex h-16 items-end gap-1.5">
        {WEEK.map((entry, index) => (
          <button
            key={`${entry.day}-${index}`}
            type="button"
            onMouseEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
            onClick={() => setActive(index)}
            aria-label={`${entry.day}: ${formatMinutes(entry.minutes)}`}
            aria-pressed={active === index}
            className="flex h-full w-full items-end rounded-[4px] focus-visible:outline-none focus-visible:shadow-focus"
          >
            <span
              className="w-full rounded-t-[3px] transition-colors duration-200"
              style={{
                height: `${(entry.minutes / max) * 100}%`,
                backgroundColor: index === active ? "#0b6bd0" : "#a9cdf0",
              }}
            />
          </button>
        ))}
      </div>
      <div className="mt-1 flex gap-1.5">
        {WEEK.map((entry, index) => (
          <span
            key={`${entry.day}-label-${index}`}
            className={cn(
              "w-full text-center text-[10px]",
              index === active ? "text-[#0a2540]" : "text-[#557392]"
            )}
          >
            {entry.day}
          </span>
        ))}
      </div>
      <p className="mt-2 text-mono text-[#0a2540]">
        {WEEK[active].day} · {formatMinutes(WEEK[active].minutes)}
      </p>
    </div>
  );
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24">
      <div className="mx-auto w-full max-w-content px-6 py-20 md:py-24">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-mono uppercase tracking-[0.14em] text-[#04101c]">
              How it works
            </p>
            <h2 className="mt-3 text-balance text-display-2 font-semibold text-[#04101c]">
              Three steps, then silence
            </h2>
            <p className="mt-4 text-body text-[#062033]">
              Kraked is designed to disappear during a session. The interface
              only asks for two things: what you are studying, and when you
              started.
            </p>
          </div>
        </Reveal>

        <Stagger className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StaggerItem className="h-full">
            <StepCard
              index={1}
              title="Open a room"
              body="Share a six-character code. Members see each other the moment they join."
            >
              <RoomDemo />
            </StepCard>
          </StaggerItem>
          <StaggerItem className="h-full">
            <StepCard
              index={2}
              title="Start the timer"
              body="Pick a subject and a mode. Pauses and resumes are recorded, not estimated."
            >
              <TimerDemo />
            </StepCard>
          </StaggerItem>
          <StaggerItem className="h-full">
            <StepCard
              index={3}
              title="Read the week"
              body="Streaks, totals and subject splits are ready when the session ends."
            >
              <WeekDemo />
            </StepCard>
          </StaggerItem>
        </Stagger>
      </div>
    </section>
  );
}
