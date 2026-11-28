import Image from "next/image";

import { HoverLift } from "@/components/motion/hover-lift";
import { Reveal } from "@/components/motion/reveal";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { Badge } from "@/components/ui/badge";

const FEATURES = [
  {
    title: "Real-time study rooms",
    description:
      "See who is actually studying right now, track collective focus time, and keep each other accountable without leaving the room.",
    image: "/features/feature1.png",
    tag: "Live",
  },
  {
    title: "Progress analytics",
    description:
      "Daily streaks, focus hours, subject breakdowns and week-over-week trends, all from the sessions you already track.",
    image: "/features/feature3.png",
    tag: "Insights",
  },
  {
    title: "Two modes, one goal",
    description:
      "Focus mode for deep work, Pomodoro mode for structured sprints. Switch when the session calls for it.",
    image: "/features/feature4.png",
    tag: "Timer",
  },
  {
    title: "Task management",
    description:
      "Break projects into tasks and tick them off during a session, so progress is visible while you work.",
    image: "/features/feature5.png",
    tag: "Planning",
  },
];

export function Features() {
  return (
    <section id="features" className="scroll-mt-24 border-b border-line">
      <div className="mx-auto w-full max-w-content px-6 py-20 md:py-28">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-mono uppercase tracking-[0.14em] text-text-3">
              Features
            </p>
            <h2 className="mt-3 text-display-2 font-semibold text-text">
              Everything you need to stay in the chair
            </h2>
            <p className="mt-4 text-body text-text-2">
              No dashboards to configure and no integrations to wire up. Open a
              room, start the timer, and the data takes care of itself.
            </p>
          </div>
        </Reveal>

        <Stagger className="mt-12 grid gap-4 md:grid-cols-2">
          {FEATURES.map((feature) => (
            <StaggerItem key={feature.title}>
              <HoverLift className="flex h-full flex-col overflow-hidden rounded-panel border border-line bg-surface">
                <div className="relative aspect-[16/9] w-full bg-surface-2">
                  <Image
                    src={feature.image}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover opacity-95"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-3 p-6">
                  <Badge variant="accent">{feature.tag}</Badge>
                  <h3 className="text-title font-semibold text-text">
                    {feature.title}
                  </h3>
                  <p className="text-body text-text-2">{feature.description}</p>
                </div>
              </HoverLift>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

const STEPS = [
  {
    title: "Open a room",
    body: "Share a six-character code. Members see each other the moment they join.",
  },
  {
    title: "Start the timer",
    body: "Pick a subject and a mode. Pauses and resumes are recorded, not estimated.",
  },
  {
    title: "Read the week",
    body: "Streaks, totals and subject splits are ready when the session ends.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 border-b border-line">
      <div className="mx-auto w-full max-w-content px-6 py-20 md:py-24">
        <Reveal>
          <h2 className="text-display-2 font-semibold text-text">
            Three steps, then silence
          </h2>
          <p className="mt-4 max-w-2xl text-body text-text-2">
            Kraked is designed to disappear during a session. The interface only
            asks for two things: what you are studying, and when you started.
          </p>
        </Reveal>

        <ol className="mt-12 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="flex flex-col gap-3 rounded-panel border border-line bg-surface p-6"
            >
              <span className="font-mono text-mono text-text-3">
                0{index + 1}
              </span>
              <h3 className="text-title font-semibold text-text">
                {step.title}
              </h3>
              <p className="text-body text-text-2">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
