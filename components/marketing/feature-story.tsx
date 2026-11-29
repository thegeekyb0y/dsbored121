"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Check } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { RoomScene, StatsScene, TaskScene, TimerScene } from "@/components/marketing/scenes";
import { cn } from "@/lib/utils";

const SCENES = [
  {
    id: "scene-rooms",
    eyebrow: "01 — Rooms",
    label: "Rooms",
    tint: "var(--accent-vivid)",
    title: "Study next to people who are actually working",
    body:
      "Share a six-character code and everyone lands in the same quiet room. Presence is live, focus time is shared, and there is nothing to chat in.",
    points: [
      "See who is studying right now",
      "Shared focus minutes, updated live",
      "Private by default — invite only",
    ],
    visual: <RoomScene />,
  },
  {
    id: "scene-timer",
    eyebrow: "02 — Timer",
    label: "Timer",
    tint: "var(--accent-vivid-3)",
    title: "One timer that tells the truth",
    body:
      "Focus mode for open-ended sessions, Pomodoro for sprints. Starts, pauses and resumes are recorded as they happen, so the total is real time, not an estimate.",
    points: [
      "Focus and Pomodoro in one control",
      "Pauses recorded, never guessed",
      "Every session saved against a subject",
    ],
    visual: <TimerScene />,
  },
  {
    id: "scene-tasks",
    eyebrow: "03 — Tasks",
    label: "Tasks",
    tint: "var(--accent-vivid-2)",
    title: "A plan you can see while you work",
    body:
      "Break the session into tasks, attach them to a subject, and tick them off as you go. The list stays beside the timer instead of in another app.",
    points: [
      "Priority and due date on every task",
      "Grouped by overdue, today and upcoming",
      "Progress survives refreshes and rooms",
    ],
    visual: <TaskScene />,
  },
  {
    id: "scene-stats",
    eyebrow: "04 — Stats",
    label: "Stats",
    tint: "var(--accent-vivid-4)",
    title: "The week, without a spreadsheet",
    body:
      "Daily bars, a 35-day heatmap and a subject split, all derived from the sessions you already tracked. Nothing to import, nothing to configure.",
    points: [
      "Streaks and totals per subject",
      "Week-over-week trend at a glance",
      "Same numbers on every device",
    ],
    visual: <StatsScene />,
  },
] as const;

type SceneProps = (typeof SCENES)[number] & {
  flip: boolean;
};

function Scene({ id, eyebrow, title, body, points, visual, flip }: SceneProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "start 38%"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [56, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.93, 1]);

  return (
    <div
      ref={ref}
      id={id}
      className="grid scroll-mt-28 items-center gap-10 lg:grid-cols-2 lg:gap-16"
    >
      <Reveal className={cn(flip && "lg:order-2")}>
        <p className="text-mono uppercase tracking-[0.14em] text-accent-vivid">
          {eyebrow}
        </p>
        <h3 className="mt-3 text-balance text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.1] text-text">
          {title}
        </h3>
        <p className="mt-4 max-w-lg text-body text-text-2">{body}</p>
        <ul className="mt-6 flex flex-col gap-2.5">
          {points.map((point) => (
            <li
              key={point}
              className="flex items-start gap-2.5 text-label text-text-2"
            >
              <span
                className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full"
                style={{
                  backgroundColor:
                    "color-mix(in oklab, var(--accent-vivid) 16%, transparent)",
                  color: "var(--accent-vivid)",
                }}
              >
                <Check className="size-3" />
              </span>
              {point}
            </li>
          ))}
        </ul>
      </Reveal>

      <div className={cn("relative", flip && "lg:order-1")}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-[radial-gradient(50%_50%_at_50%_50%,var(--accent-vivid),transparent_72%)] opacity-[0.16] blur-3xl dark:opacity-[0.24]"
        />
        <motion.div
          style={reduce ? undefined : { y, scale }}
          initial={reduce ? false : { opacity: 0 }}
          whileInView={reduce ? undefined : { opacity: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative"
        >
          {visual}
        </motion.div>
      </div>
    </div>
  );
}

export function FeatureStory() {
  return (
    <section
      id="features"
      className="relative scroll-mt-24 overflow-hidden border-b border-line"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-12rem] top-24 size-[34rem] rounded-full bg-[radial-gradient(circle,var(--accent-vivid-3),transparent_65%)] opacity-[0.08] blur-[110px] dark:opacity-[0.16]"
      />

      <div className="relative mx-auto w-full max-w-content px-6 py-20 md:py-28">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <div className="max-w-2xl">
              <p className="text-mono uppercase tracking-[0.14em] text-text-3">
                Features
              </p>
              <h2 className="mt-3 text-balance text-display-2 font-semibold text-text">
                Four surfaces, one{" "}
                <span className="bg-[linear-gradient(100deg,var(--accent-vivid),var(--accent-vivid-2))] bg-clip-text text-transparent">
                  study loop
                </span>
              </h2>
              <p className="mt-4 text-body text-text-2">
                Open a room, start the timer, pick a task, read the week. Each
                surface feeds the next, so nothing has to be logged twice.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.05}>
            <nav aria-label="Feature sections" className="flex flex-wrap gap-2">
              {SCENES.map((scene) => (
                <a
                  key={scene.id}
                  href={`#${scene.id}`}
                  className="inline-flex items-center gap-2 rounded-pill border border-line bg-surface px-3 py-1.5 text-label text-text-2 transition-[background-color,color,transform] duration-[var(--duration-ui)] ease-[var(--ease-out)] hover:-translate-y-px hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
                >
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: scene.tint }}
                  />
                  {scene.label}
                </a>
              ))}
            </nav>
          </Reveal>
        </div>

        <div className="mt-16 flex flex-col gap-24 md:gap-28 lg:mt-24 lg:gap-32">
          {SCENES.map((scene, index) => (
            <Scene key={scene.id} {...scene} flip={index % 2 === 1} />
          ))}
        </div>
      </div>
    </section>
  );
}
