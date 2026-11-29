"use client";

import type { ReactNode } from "react";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

/**
 * Adds a scroll-linked lift to the hero preview. The transform is
 * intentionally tiny (tens of pixels) so the card never detaches from the copy
 * above it. No glow: the landing stays flat.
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

  return (
    <div ref={ref} className="relative mx-auto w-full">
      <motion.div
        style={reduce ? undefined : { y, scale }}
        className="relative"
      >
        {children}
      </motion.div>
    </div>
  );
}
