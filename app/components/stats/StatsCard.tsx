import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";

export function StatsCard({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <div
      className={cn(
        "stats-reveal min-w-0 rounded-[28px] border border-[color:var(--line)] bg-card p-5 shadow-[0_18px_44px_-32px_rgba(4,16,28,0.5)] transition-[translate,background-color,border-color,box-shadow] duration-150 dark:border-white/6 dark:bg-[#0b2036] dark:shadow-none sm:p-6",
        className
      )}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}

export function SectionHeader({
  title,
  hint,
  right,
  className,
}: {
  title: string;
  hint?: string;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex items-start justify-between gap-3", className)}>
      <div className="min-w-0">
        <h2 className="text-[18px] font-semibold tracking-[-0.01em] text-ink">
          {title}
        </h2>
        {hint ? (
          <p className="mt-0.5 text-12 text-ink-2">{hint}</p>
        ) : null}
      </div>
      {right ? <div className="shrink-0 text-12 text-ink-2">{right}</div> : null}
    </header>
  );
}
