"use client";

import { motion, useReducedMotion } from "motion/react";
import { Coffee, Flame, Play, Users } from "lucide-react";

const PRESENCE = [
  {
    name: "Aarav",
    subject: "Physics",
    minutes: 42,
    progress: 82,
    tint: "#0b6bd0",
    avatar: "/avatars/avatar0.jpg",
  },
  {
    name: "Mei",
    subject: "Calculus",
    minutes: 37,
    progress: 66,
    tint: "#0aa5a5",
    avatar: "/avatars/avatar4.jpg",
  },
  {
    name: "Diego",
    subject: "Biology",
    minutes: 28,
    progress: 51,
    tint: "#f5b544",
    avatar: "/avatars/avatar7.jpg",
  },
];

/**
 * Static product preview for the hero. Deliberately not wired to real data:
 * it renders deterministically so the landing stays a static route, and it is
 * visible in the server-rendered HTML rather than waiting for hydration.
 */
export function LiveRoomPreview() {
  const reduce = useReducedMotion();

  return (
    <div className="relative mx-auto w-full max-w-3xl">
      <motion.div
        animate={reduce ? undefined : { y: [0, -7, 0] }}
        transition={
          reduce
            ? undefined
            : { duration: 6, repeat: Infinity, ease: "easeInOut" }
        }
        className="absolute -right-2 -top-5 z-10 hidden items-center gap-2 rounded-pill border border-line bg-surface px-3 py-1.5 text-label font-medium text-text sm:flex"
      >
        <Flame className="size-4 text-[#e08a00]" aria-hidden="true" />
        7 day streak
      </motion.div>

      <div className="rounded-hero border border-line bg-surface p-4 text-left sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="relative inline-flex size-2.5">
              <span className="absolute inline-flex size-full rounded-full bg-[#0b6bd0] opacity-70 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2.5 rounded-full bg-[#0b6bd0]" />
            </span>
            <span className="text-label font-medium text-text">
              Focus room
            </span>
            <span className="rounded-[6px] border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-mono text-text-3">
              ISO123
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-pill bg-[#e6f1fd] px-2.5 py-0.5 text-mono font-medium text-[#0b5cb0]">
              Focus mode
            </span>
            <span className="rounded-pill bg-surface-2 px-2.5 py-0.5 text-mono text-text-2">
              Pomodoro
            </span>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-[1.1fr_1fr]">
          <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-panel border border-line bg-surface-2 px-4 py-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 -top-16 mx-auto size-48 rounded-full opacity-20 blur-3xl"
              style={{
                background:
                  "radial-gradient(circle, #0b6bd0, transparent 65%)",
              }}
            />
            <p className="text-label text-text-3">Elapsed</p>
            <p className="relative mt-1 font-mono text-5xl font-semibold tracking-tight text-text tabular-nums">
              19:28
            </p>
            <div className="mt-5 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-surface-3 px-3 py-1 text-label text-text-2">
                <Coffee className="size-3.5" aria-hidden="true" /> 5 min break
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-[#0b6bd0] px-3 py-1 text-label font-medium text-white">
                <Play className="size-3.5 fill-current" aria-hidden="true" /> Pause
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-label text-text-3">
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-3.5" aria-hidden="true" /> In this room
              </span>
              <span>Today</span>
            </div>

            <ul className="flex flex-col gap-2">
              {PRESENCE.map((person) => (
                <li
                  key={person.name}
                  className="flex items-center gap-3 rounded-card border border-line bg-surface-2 px-3 py-2"
                >
                  <span className="relative size-8 shrink-0">
                    <span
                      className="absolute inset-0 rounded-full bg-cover bg-center"
                      style={{ backgroundImage: `url(${person.avatar})` }}
                      aria-hidden="true"
                    />
                    <span
                      className="absolute -inset-0.5 rounded-full ring-2"
                      style={{ color: person.tint }}
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-label font-medium text-text">
                      {person.name}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="truncate font-mono text-mono text-text-3">
                        {person.subject}
                      </span>
                      <span className="h-1 w-full max-w-16 overflow-hidden rounded-full bg-surface-3">
                        <span
                          className="block h-full rounded-full"
                          style={{
                            width: `${person.progress}%`,
                            backgroundColor: person.tint,
                          }}
                        />
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-label text-text-2 tabular-nums">
                    {person.minutes}m
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
