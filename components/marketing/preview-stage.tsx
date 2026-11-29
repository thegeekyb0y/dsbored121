"use client";

import type { ReactNode } from "react";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

/**
 * Adds a scroll-linked lift and a colour halo to the hero preview. The
 * transform is intentionally tiny (tens of pixels) so the card never detaches
 * from the copy above it.
 */
export function PreviewStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "end 10%"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [24, -16]);
  const scale = useTransform(scrollYProgress, [0, 0.55, 1], [0.975, 1, 1.01]);
  const glow = useTransform(scrollYProgress, [0, 0.6], [0.25, 0.6]);

  return (
    <div ref={ref} className="relative mx-auto w-full">
      <motion.div
        aria-hidden="true"
        style={{ opacity: reduce ? 0.4 : glow }}
        className="pointer-events-none absolute inset-x-10 -bottom-10 top-10 rounded-[3rem] bg-[radial-gradient(60%_60%_at_50%_50%,var(--accent-vivid),transparent_70%)] blur-[70px]"
      />
      <motion.div
        style={reduce ? undefined : { y, scale }}
        className="relative"
      >
        {children}
      </motion.div>
    </div>
  );
}
