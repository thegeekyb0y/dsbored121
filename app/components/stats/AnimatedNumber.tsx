"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

import { useSettings } from "@/app/lib/settings-context";
import { cn } from "@/lib/utils";

export function AnimatedNumber({
  value,
  format,
  className,
  duration = 560,
}: {
  value: number;
  format: (value: number) => string;
  className?: string;
  duration?: number;
}) {
  const reduceMotion = useReducedMotion();
  const { motion } = useSettings();
  const [display, setDisplay] = useState(0);
  const previous = useRef(0);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    const reduced = reduceMotion || motion === "reduced";
    const from = previous.current;
    previous.current = value;

    if (reduced || from === value) {
      const frame = requestAnimationFrame(() => setDisplay(value));
      return () => cancelAnimationFrame(frame);
    }

    if (frame.current !== null) cancelAnimationFrame(frame.current);
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + (value - from) * eased);
      if (progress < 1) frame.current = requestAnimationFrame(tick);
    };

    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [duration, motion, reduceMotion, value]);

  return (
    <span className={cn("tabular-nums", className)}>
      {format(display)}
    </span>
  );
}
