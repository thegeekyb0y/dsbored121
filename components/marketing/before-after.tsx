"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Bell, Check, Clock3, Coffee, Play } from "lucide-react";

function ScatteredPanel() {
  return (
    <div className="flex flex-col gap-3 rounded-hero border border-line bg-surface-2 p-6">
      <p className="text-mono uppercase tracking-[0.14em] text-text-3">
        Before
      </p>
      <p className="text-title font-semibold text-text">Scattered focus</p>
      <div className="mt-2 flex flex-col gap-2 text-label text-text-2">
        {[
          [Bell, "7 unread notifications"],
          [Clock3, "3 timers running in tabs"],
          [Coffee, "Started 40 minutes late"],
        ].map(([Icon, label]) => {
          const ItemIcon = Icon as typeof Bell;
          return (
            <span
              key={String(label)}
              className="flex items-center gap-2 rounded-card border border-line bg-surface px-3 py-2"
            >
              <ItemIcon className="size-4 text-text-3" />
              {String(label)}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function FocusedPanel() {
  return (
    <div className="flex flex-col gap-3 rounded-hero border border-line bg-surface p-6 shadow-lift">
      <p className="text-mono uppercase tracking-[0.14em] text-text-3">
        After
      </p>
      <p className="text-title font-semibold text-text">One session, one timer</p>
      <div className="mt-2 flex flex-col items-center gap-3 rounded-panel border border-line bg-surface-2 px-6 py-8">
        <p className="font-mono text-5xl font-semibold tabular-nums text-text">
          42:10
        </p>
        <p className="flex items-center gap-1.5 text-label text-success">
          <Play className="size-3.5 fill-current" /> Physics · focus mode
        </p>
        <span className="flex items-center gap-1.5 rounded-pill bg-success/15 px-3 py-1 text-label text-success">
          <Check className="size-3.5" /> 2 h tracked today
        </span>
      </div>
    </div>
  );
}

export function BeforeAfter() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });
  const clip = useTransform(
    scrollYProgress,
    [0, 1],
    ["circle(0% at 50% 55%)", "circle(78% at 50% 55%)"]
  );

  return (
    <section className="border-b border-line">
      <div className="mx-auto w-full max-w-content px-6 py-20 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-mono uppercase tracking-[0.14em] text-text-3">
            The difference
          </p>
          <h2 className="mt-3 text-display-2 font-semibold text-balance text-text">
            From scattered to one session
          </h2>
          <p className="mt-4 text-body text-text-2">
            Scroll to watch the noise give way to a single timer. Nothing else
            asks for attention.
          </p>
        </div>

        <div ref={ref} className="mx-auto mt-10 max-w-3xl">
          {reduce ? (
            <div className="grid gap-4 md:grid-cols-2">
              <ScatteredPanel />
              <FocusedPanel />
            </div>
          ) : (
            <div className="relative">
              <ScatteredPanel />
              <motion.div
                style={{ clipPath: clip }}
                className="absolute inset-0"
                aria-hidden="true"
              >
                <FocusedPanel />
              </motion.div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
