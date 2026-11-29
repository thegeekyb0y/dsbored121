"use client";

import { motion, useReducedMotion } from "motion/react";
import { Copy, Users } from "lucide-react";

import { BentoCard } from "@/components/marketing/bento/bento-card";
import { stagger } from "@/lib/motion";

const MEMBERS = [
  { name: "Aarav", subject: "Physics", minutes: 42, progress: 84 },
  { name: "Mei", subject: "Calculus", minutes: 37, progress: 66 },
  { name: "Diego", subject: "Biology", minutes: 28, progress: 48 },
];

export function RoomsCard({ className }: { className?: string }) {
  const reduce = useReducedMotion();

  return (
    <BentoCard
      accent="var(--accent-vivid)"
      label="01 — Rooms"
      title="Study next to people working"
      body="Presence is live, focus minutes are shared, and there is nothing to chat in."
      className={className}
    >
      <div className="flex items-center justify-between gap-3 rounded-[1rem] border border-white/8 bg-black/25 px-3 py-2">
        <span className="inline-flex items-center gap-2 text-label font-medium text-bento-ink">
          <span className="relative inline-flex size-1.5">
            <span className="absolute inline-flex size-full rounded-full bg-[var(--card-accent)] opacity-70 motion-safe:animate-ping" />
            <span className="relative inline-flex size-1.5 rounded-full bg-[var(--card-accent)]" />
          </span>
          Physics focus
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-mono text-bento-ink-2">
          ISO123
          <Copy className="size-3" aria-hidden="true" />
        </span>
      </div>

      <motion.ul
        initial={reduce ? false : "hidden"}
        whileInView={reduce ? undefined : "visible"}
        viewport={{ once: true, margin: "-60px" }}
        variants={{ hidden: {}, visible: stagger.container }}
        className="mt-2 flex flex-1 flex-col gap-2"
      >
        {MEMBERS.map((member) => (
          <motion.li
            key={member.name}
            variants={{
              hidden: { opacity: 0, x: -10 },
              visible: { opacity: 1, x: 0, ...stagger.item },
            }}
            className="flex items-center gap-3 rounded-[0.9rem] border border-white/6 bg-white/[0.03] px-3 py-2 transition-colors duration-200 hover:bg-white/[0.07]"
          >
            <span className="relative inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-label font-semibold text-bento-ink">
              {member.name.slice(0, 1)}
              <span
                className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-[var(--card-accent)] ring-2 ring-[#101d2d]"
                aria-hidden="true"
              />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-label font-medium text-bento-ink">
                {member.name}
              </p>
              <p className="truncate font-mono text-mono text-bento-ink-2">
                {member.subject}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-mono tabular-nums text-bento-ink-2">
                {member.minutes}m
              </span>
              <span className="hidden h-1 w-14 overflow-hidden rounded-full bg-white/10 sm:block">
                <span
                  className="block h-full rounded-full bg-[var(--card-accent)] transition-[width] duration-500 ease-[var(--ease-out)]"
                  style={{ width: `${member.progress}%` }}
                />
              </span>
            </div>
          </motion.li>
        ))}
      </motion.ul>

      <div className="mt-2 flex items-center justify-between rounded-[0.9rem] bg-white/5 px-3 py-1.5 text-mono text-bento-ink-2">
        <span className="inline-flex items-center gap-1.5">
          <Users className="size-3.5" aria-hidden="true" /> You are studying
        </span>
        <span className="font-mono tabular-nums">00:19:28</span>
      </div>
    </BentoCard>
  );
}
