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
 * Colour field behind the hero: a cool blue wash from the upper left that
 * drifts into teal and emerald on the right. Blurred blobs, not a canvas, and
 * completely still when reduced motion is requested.
 */
export function HeroAura() {
  const reduce = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 55, damping: 18, mass: 0.7 });
  const y = useSpring(rawY, { stiffness: 55, damping: 18, mass: 0.7 });

  const blueX = useTransform(x, [-1, 1], [-90, 90]);
  const blueY = useTransform(y, [-1, 1], [-50, 50]);
  const tealX = useTransform(x, [-1, 1], [60, -60]);
  const tealY = useTransform(y, [-1, 1], [40, -40]);
  const emeraldX = useTransform(x, [-1, 1], [-40, 40]);
  const emeraldY = useTransform(y, [-1, 1], [55, -55]);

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
          x: blueX,
          y: blueY,
          background:
            "radial-gradient(circle, #1d4f7f 0%, rgba(29,79,127,0) 64%)",
        }}
        className="absolute -top-72 left-1/2 -ml-[30rem] size-[60rem] rounded-full opacity-70 blur-[120px]"
      />
      <motion.div
        style={{
          x: tealX,
          y: tealY,
          background:
            "radial-gradient(circle, #0f6b70 0%, rgba(15,107,112,0) 62%)",
        }}
        className="absolute -top-40 right-[-14rem] size-[44rem] rounded-full opacity-60 blur-[120px]"
      />
      <motion.div
        style={{
          x: emeraldX,
          y: emeraldY,
          background:
            "radial-gradient(circle, #0f7a4f 0%, rgba(15,122,79,0) 62%)",
        }}
        className="absolute bottom-[-16rem] left-[-10rem] size-[40rem] rounded-full opacity-60 blur-[120px]"
      />
    </div>
  );
}
