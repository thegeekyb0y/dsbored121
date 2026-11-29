import type { CSSProperties, ReactNode } from "react";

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
 * White card on the blue bento slab. The accent is used for the corner dot,
 * the hover border and the card's own mocks; there is no pointer glow.
 */
export function BentoCard({
  accent,
  label,
  title,
  body,
  children,
  className,
}: BentoCardProps) {
  return (
    <div
      style={{ "--accent-strong": accent } as CSSProperties}
      className={cn(
        "bento-card relative flex flex-col overflow-hidden rounded-[1.5rem] border p-5 md:p-6",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-mono uppercase tracking-[0.14em] text-bento-ink-2">
            {label}
          </p>
          <h3 className="mt-2 text-[1.3rem] font-semibold leading-tight text-bento-ink">
            {title}
          </h3>
          <p className="mt-1.5 max-w-md text-label text-bento-ink-2">{body}</p>
        </div>
        <span
          aria-hidden="true"
          className="mt-1.5 size-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: accent }}
        />
      </div>

      <div className="mt-4 flex flex-1 flex-col">{children}</div>
    </div>
  );
}
