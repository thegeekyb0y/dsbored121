"use client";

import { useEffect } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

/**
 * Soft colour field behind the hero that drifts a few pixels with the pointer.
 * Blurred, low-opacity blobs rather than a canvas: cheap to paint, easy to keep
 * accessible, and completely still when reduced motion is requested.
 */
export function HeroAura() {
  const reduce = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 55, damping: 18, mass: 0.7 });
  const y = useSpring(rawY, { stiffness: 55, damping: 18, mass: 0.7 });

  const emeraldX = useTransform(x, [-1, 1], [-70, 70]);
  const emeraldY = useTransform(y, [-1, 1], [-40, 40]);
  const amberX = useTransform(x, [-1, 1], [50, -50]);
  const amberY = useTransform(y, [-1, 1], [30, -30]);
  const indigoX = useTransform(x, [-1, 1], [-30, 30]);
  const indigoY = useTransform(y, [-1, 1], [45, -45]);

  useEffect(() => {
    if (reduce) return;

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      rawX.set((event.clientX / window.innerWidth) * 2 - 1);
      rawY.set((event.clientY / window.innerHeight) * 2 - 1);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [rawX, rawY, reduce]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <motion.div
        style={{
          x: emeraldX,
          y: emeraldY,
          background:
            "radial-gradient(circle, var(--accent-vivid) 0%, transparent 62%)",
        }}
        className="absolute -top-64 left-1/2 -ml-[26rem] size-[52rem] rounded-full opacity-[0.16] blur-[110px] dark:opacity-[0.28]"
      />
      <motion.div
        style={{
          x: amberX,
          y: amberY,
          background:
            "radial-gradient(circle, var(--accent-vivid-2) 0%, transparent 60%)",
        }}
        className="absolute -top-24 right-[-10rem] size-[34rem] rounded-full opacity-[0.14] blur-[100px] dark:opacity-[0.2]"
      />
      <motion.div
        style={{
          x: indigoX,
          y: indigoY,
          background:
            "radial-gradient(circle, var(--accent-vivid-3) 0%, transparent 62%)",
        }}
        className="absolute bottom-[-14rem] left-[-8rem] size-[30rem] rounded-full opacity-[0.12] blur-[100px] dark:opacity-[0.2]"
      />
    </div>
  );
}
