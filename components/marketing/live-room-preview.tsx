"use client";

import { motion, useReducedMotion } from "motion/react";
import { Coffee, Flame, Play, Users } from "lucide-react";

import { spring, stagger } from "@/lib/motion";
import { Badge } from "@/components/ui/badge";

const PRESENCE = [
  {
    name: "Aarav",
    subject: "Physics",
    minutes: 42,
    progress: 82,
    tint: "var(--accent-vivid)",
    avatar: "/avatars/avatar0.jpg",
  },
  {
    name: "Mei",
    subject: "Calculus",
    minutes: 37,
    progress: 66,
    tint: "var(--accent-vivid-3)",
    avatar: "/avatars/avatar4.jpg",
  },
  {
    name: "Diego",
    subject: "Biology",
    minutes: 28,
    progress: 51,
    tint: "var(--accent-vivid-2)",
    avatar: "/avatars/avatar7.jpg",
  },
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
      <motion.div
        animate={reduce ? undefined : { y: [0, -7, 0] }}
        transition={
          reduce
            ? undefined
            : { duration: 6, repeat: Infinity, ease: "easeInOut" }
        }
        className="absolute -right-2 -top-5 z-10 hidden items-center gap-2 rounded-pill border border-line bg-surface px-3 py-1.5 text-label font-medium text-text shadow-lift sm:flex"
      >
        <Flame className="size-4 text-accent-vivid-2" />
        7 day streak
      </motion.div>

      <div className="rounded-hero border border-line bg-surface p-4 text-left shadow-lift sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="relative inline-flex size-2.5">
              <span className="absolute inline-flex size-full rounded-full bg-accent-vivid opacity-70 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2.5 rounded-full bg-accent-vivid" />
            </span>
            <span className="text-label font-medium text-text">
              Focus room
            </span>
            <span className="rounded-[6px] border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-mono text-text-3">
              ISO123
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="accent">Focus mode</Badge>
            <Badge>Pomodoro</Badge>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-[1.1fr_1fr]">
          <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-panel border border-line bg-surface-2 px-4 py-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 -top-16 mx-auto size-48 rounded-full bg-[radial-gradient(circle,var(--accent-vivid),transparent_65%)] opacity-25 blur-3xl"
            />
            <p className="text-label text-text-3">Elapsed</p>
            <p className="relative mt-1 font-mono text-5xl font-semibold tracking-tight text-text tabular-nums">
              19:28
            </p>
            <div className="mt-5 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-surface-3 px-3 py-1 text-label text-text-2">
                <Coffee className="size-3.5" /> 5 min break
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-[color:var(--accent-vivid)] px-3 py-1 text-label font-medium text-[color:var(--cta-ink)] shadow-[0_8px_20px_-10px_var(--accent-vivid)]">
                <Play className="size-3.5 fill-current" /> Pause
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

            <motion.ul
              initial={reduce ? false : "hidden"}
              animate={reduce ? undefined : "visible"}
              variants={{ hidden: {}, visible: stagger.container }}
              className="flex flex-col gap-2"
            >
              {PRESENCE.map((person) => (
                <motion.li
                  key={person.name}
                  variants={{
                    hidden: { opacity: 0, y: 10 },
                    visible: { opacity: 1, y: 0, ...stagger.item },
                  }}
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
                </motion.li>
              ))}
            </motion.ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
