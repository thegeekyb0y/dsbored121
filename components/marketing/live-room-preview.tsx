"use client";

import { motion, useReducedMotion } from "motion/react";
import { Coffee, Play, Users } from "lucide-react";

import { spring } from "@/lib/motion";
import { Badge } from "@/components/ui/badge";

const PRESENCE = [
  { name: "Aarav", subject: "Physics", minutes: 42, avatar: "/avatars/avatar0.jpg" },
  { name: "Mei", subject: "Calculus", minutes: 37, avatar: "/avatars/avatar4.jpg" },
  { name: "Diego", subject: "Biology", minutes: 28, avatar: "/avatars/avatar7.jpg" },
];

/**
 * Static product preview for the hero. Deliberately not wired to real data —
 * it renders deterministically so the landing stays a static route.
 */
export function LiveRoomPreview() {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 24 }}
      animate={reduce ? undefined : { opacity: 1, y: 0 }}
      transition={spring.reveal}
      className="relative mx-auto w-full max-w-3xl"
    >
      <div className="rounded-hero border border-line bg-surface p-4 shadow-lift sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-2.5 rounded-full bg-success" />
            <span className="text-label font-medium text-text">
              Focus room · 3 studying
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="accent">Focus mode</Badge>
            <Badge>Pomodoro</Badge>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col items-center justify-center rounded-panel border border-line bg-surface-2 px-4 py-8">
            <p className="text-label text-text-3">Elapsed</p>
            <p className="mt-1 font-mono text-5xl font-semibold tracking-tight text-text tabular-nums">
              19:28
            </p>
            <div className="mt-5 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-surface-3 px-3 py-1 text-label text-text-2">
                <Coffee className="size-3.5" /> 5 min break
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-accent-brand px-3 py-1 text-label text-white">
                <Play className="size-3.5" /> Pause
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-label text-text-3">
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-3.5" /> In this room
              </span>
              <span>Today</span>
            </div>
            {PRESENCE.map((person) => (
              <div
                key={person.name}
                className="flex items-center gap-3 rounded-card border border-line bg-surface-2 px-3 py-2"
              >
                <span
                  className="size-8 shrink-0 rounded-full bg-cover bg-center"
                  style={{ backgroundImage: `url(${person.avatar})` }}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-label font-medium text-text">
                    {person.name}
                  </p>
                  <p className="truncate text-mono text-text-3">
                    {person.subject}
                  </p>
                </div>
                <span className="font-mono text-label text-text-2 tabular-nums">
                  {person.minutes}m
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
