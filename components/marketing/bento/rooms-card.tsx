"use client";

import { motion, useReducedMotion } from "motion/react";
import { Copy, Users } from "lucide-react";

import { BentoCard } from "@/components/marketing/bento/bento-card";
import { stagger } from "@/lib/motion";

const MEMBERS = [
  {
    initial: "A",
    name: "Aarav",
    subject: "Physics",
    minutes: 42,
    progress: 84,
    tint: "var(--bento-blue)",
    text: "#0b5cb0",
  },
  {
    initial: "M",
    name: "Mei",
    subject: "Calculus",
    minutes: 37,
    progress: 66,
    tint: "var(--bento-teal)",
    text: "#067a7a",
  },
  {
    initial: "D",
    name: "Diego",
    subject: "Biology",
    minutes: 28,
    progress: 48,
    tint: "var(--bento-amber)",
    text: "#9a6200",
  },
];

export function RoomsCard({ className }: { className?: string }) {
  const reduce = useReducedMotion();

  return (
    <BentoCard
      accent="var(--bento-blue)"
      label="01 — Rooms"
      title="Study next to people working"
      body="Presence is live, focus minutes are shared, and there is nothing to chat in."
      className={className}
    >
      <div className="flex items-center justify-between gap-3 rounded-xl bg-bento-tint px-3 py-2">
        <span className="inline-flex items-center gap-2 text-label font-medium text-bento-ink">
          <span className="size-2 rounded-full bg-bento-blue" />
          Physics focus
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-bento-line bg-white px-2 py-0.5 font-mono text-mono text-bento-ink-2">
          ISO123
          <Copy className="size-3" aria-hidden="true" />
        </span>
      </div>

      <motion.ul
        initial={reduce ? false : "hidden"}
        animate={reduce ? undefined : "visible"}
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
            className="flex items-center gap-3 rounded-xl bg-bento-tint px-3 py-2 transition-colors duration-200 hover:bg-[#e8f0fa]"
          >
            <span
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-label font-semibold text-white"
              style={{ backgroundColor: member.tint }}
            >
              {member.initial}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-label font-medium text-bento-ink">
                {member.name}
              </p>
              <p
                className="truncate font-mono text-mono"
                style={{ color: member.text }}
              >
                {member.subject}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-mono tabular-nums text-bento-ink">
                {member.minutes}m
              </span>
              <span className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-[#dbeafe] sm:block">
                <span
                  className="block h-full rounded-full"
                  style={{
                    width: `${member.progress}%`,
                    backgroundColor: member.tint,
                  }}
                />
              </span>
            </div>
          </motion.li>
        ))}
      </motion.ul>

      <div className="mt-2 flex items-center justify-between rounded-xl bg-bento-tint px-3 py-2 text-mono text-bento-ink-2">
        <span className="inline-flex items-center gap-1.5">
          <Users className="size-3.5" aria-hidden="true" /> You are studying
        </span>
        <span className="font-mono font-medium tabular-nums text-bento-ink">
          00:19:28
        </span>
      </div>
    </BentoCard>
  );
}
