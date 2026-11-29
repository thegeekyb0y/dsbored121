"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

export const NAV_SECTIONS = [
  { href: "#features", id: "features", label: "Features" },
  { href: "#how-it-works", id: "how-it-works", label: "How it works" },
  { href: "#faq", id: "faq", label: "FAQ" },
] as const;

type NavLinksProps = {
  className?: string;
  /** Sit on the hero ramp rather than the solid page bar. */
  overHero?: boolean;
};

/**
 * Section links whose indicator glides between items. The active section is
 * driven by an IntersectionObserver ratio map, so the underline is correct at
 * any zoom level or content height and clears above the first section.
 */
export function NavLinks({ className, overHero = false }: NavLinksProps) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const ratios = useRef(new Map<string, number>());
  const current = hovered ?? active;

  useEffect(() => {
    const targets = NAV_SECTIONS.map((section) =>
      document.getElementById(section.id)
    ).filter((element): element is HTMLElement => element !== null);

    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.current.set(
            entry.target.id,
            entry.isIntersecting ? entry.intersectionRatio : 0
          );
        }

        let best: string | null = null;
        let bestRatio = 0;

        for (const [id, ratio] of ratios.current) {
          if (ratio > bestRatio) {
            best = id;
            bestRatio = ratio;
          }
        }

        setActive(best ? `#${best}` : null);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.2, 0.6] }
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  return (
    <nav aria-label="Primary" className={cn("items-center gap-1", className)}>
      {NAV_SECTIONS.map((section) => {
        const isCurrent = current === section.href;

        return (
          <a
            key={section.href}
            href={section.href}
            aria-current={active === section.href ? "true" : undefined}
            onMouseEnter={() => setHovered(section.href)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(section.href)}
            onBlur={() => setHovered(null)}
            className={cn(
              "relative rounded-pill px-3 py-2 text-label transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus",
              overHero
                ? isCurrent
                  ? "bg-[color:var(--hero-nav-active)] text-[color:var(--hero-nav-ink)]"
                  : "text-[color:var(--hero-nav-ink-soft)] hover:bg-[color:var(--hero-nav-hover)] hover:text-[color:var(--hero-nav-ink)]"
                : isCurrent
                  ? "bg-surface-2 text-text"
                  : "text-text-2 hover:bg-surface-2 hover:text-text"
            )}
          >
            {section.label}
            {isCurrent ? (
              <motion.span
                layoutId="nav-underline"
                transition={reduce ? { duration: 0 } : spring.ui}
                className={cn(
                  "absolute inset-x-3 bottom-0.5 h-[2px] rounded-full",
                  overHero
                    ? "bg-[color:var(--hero-nav-accent)]"
                    : "bg-[color:var(--ocean-500)]"
                )}
              />
            ) : null}
          </a>
        );
      })}
    </nav>
  );
}
