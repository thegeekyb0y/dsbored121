"use client";

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

type BentoCardProps = {
  accent: string;
  label: string;
  title: string;
  body: string;
  children: ReactNode;
  className?: string;
};

/**
 * Shared shell for the four bento cards. The accent is applied as
 * --accent-strong; the card starts slate and the CSS component class swaps
 * --card-accent to that accent on hover, so every child that reads
 * var(--card-accent) colours itself without extra JS.
 */
export function BentoCard({
  accent,
  label,
  title,
  body,
  children,
  className,
}: BentoCardProps) {
  const reduce = useReducedMotion();

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      "--mx",
      `${event.clientX - rect.left}px`
    );
    event.currentTarget.style.setProperty(
      "--my",
      `${event.clientY - rect.top}px`
    );
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      style={{ "--accent-strong": accent } as CSSProperties}
      className={cn(
        "bento-card group/card relative flex flex-col overflow-hidden rounded-[1.5rem] border border-bento-line p-5",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="bento-card-glow pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100 group-focus-within/card:opacity-100"
      />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-mono uppercase tracking-[0.14em] text-bento-ink-2/70 transition-colors duration-300 group-hover/card:text-[var(--accent-strong)] group-focus-within/card:text-[var(--accent-strong)]">
            {label}
          </p>
          <h3 className="mt-2 text-[1.3rem] font-semibold leading-tight text-bento-ink">
            {title}
          </h3>
          <p className="mt-1.5 max-w-md text-label text-bento-ink-2">{body}</p>
        </div>
        <span
          aria-hidden="true"
          className="mt-1.5 size-2.5 shrink-0 rounded-full bg-[var(--card-accent)] shadow-[0_0_12px_var(--card-accent)]"
        />
      </div>

      <div className="relative mt-4 flex flex-1 flex-col">{children}</div>
    </div>
  );
}
