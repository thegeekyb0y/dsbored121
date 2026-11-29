"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Check,
  Clock3,
  Flame,
  Pause,
  Play,
  Timer,
  Users,
} from "lucide-react";

import { spring, stagger } from "@/lib/motion";

const EASE = [0.16, 1, 0.3, 1] as [number, number, number, number];

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-hero border border-line bg-surface p-4 shadow-lift sm:p-5">
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ rooms */

const MEMBERS = [
  {
    name: "Aarav",
    subject: "Physics",
    minutes: 42,
    tint: "var(--accent-vivid)",
  },
  {
    name: "Mei",
    subject: "Calculus",
    minutes: 37,
    tint: "var(--accent-vivid-3)",
  },
  {
    name: "Diego",
    subject: "Biology",
    minutes: 28,
    tint: "var(--accent-vivid-2)",
  },
];

export function RoomScene() {
  const reduce = useReducedMotion();

  return (
    <Shell>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-label font-medium text-text">Physics focus</p>
          <p className="font-mono text-mono text-text-3">ISO123</p>
        </div>
        <span
          className="inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-mono font-medium"
          style={{
            backgroundColor:
              "color-mix(in oklab, var(--accent-vivid) 14%, transparent)",
            color: "var(--accent-vivid)",
          }}
        >
          <Users className="size-3.5" /> 3 studying
        </span>
      </div>

      <motion.ul
        initial={reduce ? false : "hidden"}
        whileInView={reduce ? undefined : "visible"}
        viewport={{ once: true, margin: "-60px" }}
        variants={{ hidden: {}, visible: stagger.container }}
        className="mt-4 flex flex-col gap-2"
      >
        {MEMBERS.map((member) => (
          <motion.li
            key={member.name}
            variants={{
              hidden: { opacity: 0, x: -12 },
              visible: { opacity: 1, x: 0, ...stagger.item },
            }}
            className="flex items-center gap-3 rounded-card border border-line bg-surface-2 px-3 py-2.5"
          >
            <span className="relative inline-flex size-9 items-center justify-center rounded-full bg-surface-3 text-label font-semibold text-text-2">
              {member.name.slice(0, 1)}
              <span
                className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full ring-2 ring-surface-2"
                style={{ backgroundColor: member.tint }}
                aria-hidden="true"
              />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-label font-medium text-text">{member.name}</p>
              <p className="font-mono text-mono text-text-3">{member.subject}</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-label text-text-2 tabular-nums">
                {member.minutes}m
              </p>
              <span className="mt-1 block h-1 w-14 overflow-hidden rounded-full bg-surface-3">
                <span
                  className="block h-full rounded-full"
                  style={{
                    width: `${Math.min(100, member.minutes * 2)}%`,
                    backgroundColor: member.tint,
                  }}
                />
              </span>
            </div>
          </motion.li>
        ))}
      </motion.ul>

      <div className="mt-3 flex items-center justify-between rounded-card bg-surface-2 px-3 py-2 text-mono text-text-3">
        <span className="inline-flex items-center gap-1.5">
          <span className="relative inline-flex size-1.5">
            <span className="absolute inline-flex size-full rounded-full bg-accent-vivid opacity-70 motion-safe:animate-ping" />
            <span className="relative inline-flex size-1.5 rounded-full bg-accent-vivid" />
          </span>
          You are studying
        </span>
        <span className="font-mono tabular-nums text-text-2">00:19:28</span>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ timer */

export function TimerScene() {
  const reduce = useReducedMotion();

  return (
    <Shell>
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-pill border border-line bg-surface-2 px-2.5 py-1 text-mono text-text-2">
          <span className="size-1.5 rounded-full bg-accent-vivid" />
          Physics
        </span>
        <span className="inline-flex items-center gap-1.5 text-mono text-text-3">
          <Timer className="size-3.5" /> Pomodoro
        </span>
      </div>

      <div className="relative mx-auto mt-6 flex size-56 items-center justify-center">
        <svg viewBox="0 0 120 120" className="absolute inset-0 size-full -rotate-90">
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke="var(--surface-3)"
            strokeWidth="6"
          />
          <motion.circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke="var(--accent-vivid)"
            strokeWidth="6"
            strokeLinecap="round"
            initial={reduce ? { pathLength: 0.72 } : { pathLength: 0 }}
            whileInView={reduce ? undefined : { pathLength: 0.72 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 1.4, ease: EASE }}
          />
        </svg>
        <div className="flex flex-col items-center">
          <p className="font-mono text-4xl font-semibold tracking-tight text-text tabular-nums">
            18:03
          </p>
          <p className="mt-1 text-mono text-text-3">of 25:00</p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-pill bg-[color:var(--accent-vivid)] px-3 py-1.5 text-label font-medium text-[color:var(--cta-ink)]">
          <Pause className="size-3.5 fill-current" /> Pause
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-pill border border-line bg-surface-2 px-3 py-1.5 text-label text-text-2">
          <Play className="size-3.5" /> Break
        </span>
      </div>

      <p className="mt-4 text-center text-mono text-text-3">
        Next break in 6m 57s
      </p>
    </Shell>
  );
}

/* ------------------------------------------------------------------ tasks */

const TASKS = [
  {
    label: "Finish problem set 4",
    subject: "Physics",
    tint: "var(--accent-vivid)",
    done: true,
  },
  {
    label: "Review integration rules",
    subject: "Calculus",
    tint: "var(--accent-vivid-3)",
    done: false,
  },
  {
    label: "Read chapter 7 notes",
    subject: "Biology",
    tint: "var(--accent-vivid-2)",
    done: false,
  },
];

export function TaskScene() {
  const reduce = useReducedMotion();

  return (
    <Shell>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-label font-medium text-text">Today&apos;s plan</p>
          <p className="text-mono text-text-3">2 of 3 done</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-pill bg-surface-2 px-2.5 py-1 text-mono text-text-2">
          <Flame className="size-3.5 text-accent-vivid-2" /> 7 days
        </span>
      </div>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-surface-3">
        <motion.span
          initial={reduce ? { width: "66%" } : { width: 0 }}
          whileInView={reduce ? undefined : { width: "66%" }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.9, ease: EASE }}
          className="block h-full rounded-full bg-[linear-gradient(90deg,var(--accent-vivid),var(--accent-vivid-2))]"
        />
      </div>

      <motion.ul
        initial={reduce ? false : "hidden"}
        whileInView={reduce ? undefined : "visible"}
        viewport={{ once: true, margin: "-60px" }}
        variants={{ hidden: {}, visible: stagger.container }}
        className="mt-4 flex flex-col gap-2"
      >
        {TASKS.map((task) => (
          <motion.li
            key={task.label}
            variants={{
              hidden: { opacity: 0, y: 8 },
              visible: { opacity: 1, y: 0, ...stagger.item },
            }}
            className="flex items-center gap-3 rounded-card border border-line bg-surface-2 px-3 py-2.5"
          >
            <span
              className="inline-flex size-5 shrink-0 items-center justify-center rounded-[6px] border"
              style={{
                borderColor: task.done ? task.tint : "var(--line-strong)",
                backgroundColor: task.done ? task.tint : "transparent",
              }}
            >
              {task.done ? (
                <Check className="size-3.5 text-white dark:text-[#04241a]" />
              ) : null}
            </span>
            <span
              className={
                task.done
                  ? "flex-1 truncate text-label text-text-3 line-through"
                  : "flex-1 truncate text-label text-text"
              }
            >
              {task.label}
            </span>
            <span
              className="rounded-pill px-2 py-0.5 text-mono"
              style={{
                color: task.tint,
                backgroundColor: `color-mix(in oklab, ${task.tint} 14%, transparent)`,
              }}
            >
              {task.subject}
            </span>
          </motion.li>
        ))}
      </motion.ul>

      <div className="mt-3 flex items-center gap-2 rounded-card border border-dashed border-line-strong px-3 py-2 text-mono text-text-3">
        <span className="inline-flex size-5 items-center justify-center rounded-[6px] border border-line-strong">
          +
        </span>
        Add a task
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ stats */

const BARS = [
  { day: "M", minutes: 96, hue: "var(--accent-vivid)" },
  { day: "T", minutes: 152, hue: "var(--accent-vivid)" },
  { day: "W", minutes: 84, hue: "var(--accent-vivid)" },
  { day: "T", minutes: 176, hue: "var(--accent-vivid)" },
  { day: "F", minutes: 128, hue: "var(--accent-vivid)" },
  { day: "S", minutes: 62, hue: "var(--accent-vivid-3)" },
  { day: "S", minutes: 118, hue: "var(--accent-vivid-2)" },
];

const HEAT = [
  0, 1, 2, 1, 3, 2, 0, 2, 3, 1, 0, 2, 1, 3, 1, 2, 3, 2, 1, 0, 3, 2, 1, 3, 2,
  1, 0, 2, 3, 1, 2, 2, 3, 1, 3,
];

export function StatsScene() {
  const reduce = useReducedMotion();

  return (
    <Shell>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-label font-medium text-text">This week</p>
          <p className="text-mono text-text-3">816 minutes focused</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-pill bg-success/12 px-2.5 py-1 text-mono text-success">
          +18%
        </span>
      </div>

      <div className="mt-5 flex h-32 items-end justify-between gap-2">
        {BARS.map((bar, index) => (
          <div
            key={`${bar.day}-${index}`}
            className="flex h-full w-full flex-col items-center justify-end gap-2"
          >
            <motion.span
              initial={reduce ? { height: `${bar.minutes / 2}%` } : { height: 0 }}
              whileInView={
                reduce ? undefined : { height: `${bar.minutes / 2}%` }
              }
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.7,
                ease: EASE,
                delay: reduce ? 0 : index * 0.06,
              }}
              className="w-full rounded-t-[6px]"
              style={{
                background: `linear-gradient(180deg, ${bar.hue}, color-mix(in oklab, ${bar.hue} 62%, transparent))`,
              }}
            />
            <span className="text-mono text-text-3">{bar.day}</span>
          </div>
        ))}
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between text-mono text-text-3">
          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="size-3.5" /> Last 5 weeks
          </span>
          <span>35 days</span>
        </div>
        <motion.div
          initial={reduce ? false : "hidden"}
          whileInView={reduce ? undefined : "visible"}
          viewport={{ once: true, margin: "-60px" }}
          variants={{ hidden: {}, visible: stagger.container }}
          className="mt-2 grid grid-cols-7 gap-1.5"
        >
          {HEAT.map((level, index) => (
            <motion.span
              key={index}
              variants={{
                hidden: { opacity: 0, scale: 0.7 },
                visible: {
                  opacity: 1,
                  scale: 1,
                  transition: { ...spring.ui, delay: index * 0.012 },
                },
              }}
              className="aspect-square rounded-[4px] border border-line"
              style={{
                backgroundColor:
                  level === 0
                    ? "var(--surface-3)"
                    : `color-mix(in oklab, var(--accent-vivid) ${
                        18 + level * 22
                      }%, var(--surface-3))`,
              }}
            />
          ))}
        </motion.div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {[
          { subject: "Physics", pct: 46, hue: "var(--accent-vivid)" },
          { subject: "Calculus", pct: 32, hue: "var(--accent-vivid-3)" },
        ].map((item) => (
          <div
            key={item.subject}
            className="rounded-card border border-line bg-surface-2 px-3 py-2"
          >
            <p className="flex items-center gap-1.5 text-mono text-text-2">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: item.hue }}
              />
              {item.subject}
            </p>
            <p className="mt-0.5 font-mono text-label text-text tabular-nums">
              {item.pct}%
            </p>
          </div>
        ))}
      </div>
    </Shell>
  );
}
