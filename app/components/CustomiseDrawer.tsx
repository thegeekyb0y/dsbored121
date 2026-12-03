"use client";

import { useRef, type ReactNode } from "react";
import { Check, Minus, Plus, RotateCcw, X } from "kubai-icons-react/line";

import { useFocusTrap } from "@/app/hooks/useFocusTrap";
import {
  ACCENT_OPTIONS,
  type AccentChoice,
  type DensityChoice,
  type DigitChoice,
  type MotionChoice,
  type Settings,
} from "@/app/lib/settings";
import { SlidingPill } from "@/components/ui/sliding-pill";
import { useSlidingPill } from "@/lib/use-sliding-pill";
import { cn } from "@/lib/utils";

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h3 className="text-12 uppercase tracking-[0.14em] text-[color:var(--ink-3)]">
        {title}
      </h3>
      {hint ? (
        <p className="mt-1 text-12 text-[color:var(--ink-3)]">{hint}</p>
      ) : null}
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  const { containerRef, pill } = useSlidingPill(String(value));

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label={label}
      className="segment-track relative flex w-full items-center gap-1 rounded-pill p-1"
    >
      <SlidingPill pill={pill} />
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            data-active={active}
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`relative z-10 flex-1 rounded-pill px-3 py-2 text-12 font-medium transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus ${cn(
              active
                ? "text-white"
                : "text-ink-2 hover:text-ink"
            )}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function CustomiseDrawer({
  open,
  onClose,
  settings,
  onChange,
  onReset,
}: {
  open: boolean;
  onClose: () => void;
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onReset: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, open, onClose);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close customisation"
        onClick={onClose}
        className="absolute inset-0 bg-black/40"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="customise-title"
        className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col overflow-y-auto border-l border-[color:var(--hairline)] bg-[color:var(--tint)] dark:border-white/10"
      >
        <header className="flex items-start justify-between gap-3 p-6 pb-4">
          <div>
            <h2
              id="customise-title"
              className="text-20 font-semibold text-[color:var(--ink)]"
            >
              Customise
            </h2>
            <p className="mt-1 text-12 text-[color:var(--ink-3)]">
              Saved on this device only.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customisation"
            className="-mr-2 inline-flex size-10 items-center justify-center rounded-full text-[color:var(--ink-3)] transition-colors duration-[var(--duration-ui)] hover:bg-[color:var(--card)] hover:text-[color:var(--ink)] focus-visible:outline-none focus-visible:shadow-focus"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>

        <div className="flex flex-col gap-6 px-6 pb-6">
          <Section title="Accent" hint="Used for actions, the streak pill and the live line.">
            <div className="flex flex-wrap gap-2">
              {ACCENT_OPTIONS.map((option) => {
                const active = settings.accent === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() =>
                      onChange({ accent: option.value as AccentChoice })
                    }
                    aria-pressed={active}
                    aria-label={option.label}
                    title={option.label}
                    className={cn(
                      "inline-flex size-9 items-center justify-center rounded-full ring-1 ring-inset ring-black/10 transition-transform duration-[var(--duration-ui)] hover:scale-105 focus-visible:outline-none focus-visible:shadow-focus",
                      active &&
                        "ring-2 ring-offset-2 ring-offset-[color:var(--tint)] ring-[color:var(--ink)]"
                    )}
                    style={{ backgroundColor: option.color }}
                  >
                    {active ? (
                      <Check
                        className={cn(
                          "size-4",
                          option.value === "amber" || option.value === "mint"
                            ? "text-[#08233d]"
                            : "text-white"
                        )}
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </Section>

          <Section title="Density" hint="Tighter cards fit more on a laptop screen.">
            <Segmented<DensityChoice>
              label="Density"
              value={settings.density}
              onChange={(density) => onChange({ density })}
              options={[
                { value: "comfortable", label: "Comfortable" },
                { value: "compact", label: "Compact" },
              ]}
            />
          </Section>

          <Section
            title="Daily goal"
            hint="The streak card measures today against this."
          >
            <div className="flex items-center justify-between gap-3 rounded-pill bg-[color:var(--card)] p-1">
              <button
                type="button"
                onClick={() =>
                  onChange({ goalHours: Math.max(1, settings.goalHours - 1) })
                }
                disabled={settings.goalHours <= 1}
                aria-label="Decrease daily goal"
                className="inline-flex size-9 items-center justify-center rounded-full text-[color:var(--ink-3)] transition-colors duration-[var(--duration-ui)] hover:bg-[color:var(--tint)] hover:text-[color:var(--ink)] focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="size-4" aria-hidden="true" />
              </button>
              <span className="text-14 font-medium text-[color:var(--ink)]">
                {settings.goalHours}h
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange({ goalHours: Math.min(12, settings.goalHours + 1) })
                }
                disabled={settings.goalHours >= 12}
                aria-label="Increase daily goal"
                className="inline-flex size-9 items-center justify-center rounded-full text-[color:var(--ink-3)] transition-colors duration-[var(--duration-ui)] hover:bg-[color:var(--tint)] hover:text-[color:var(--ink)] focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="size-4" aria-hidden="true" />
              </button>
            </div>
          </Section>

          <Section title="Timer digits">
            <p
              className={cn(
                "mb-3 text-32 tabular-nums text-[color:var(--ink)]",
                settings.digits === "sans" ? "font-sans" : "font-mono"
              )}
              aria-hidden="true"
            >
              12:34
            </p>
            <Segmented<DigitChoice>
              label="Timer digits"
              value={settings.digits}
              onChange={(digits) => onChange({ digits })}
              options={[
                { value: "mono", label: "Mono" },
                { value: "sans", label: "Sans" },
              ]}
            />
          </Section>

          <Section
            title="Motion"
            hint="Reduce removes transitions, the live pulse and the spinning refresh icon."
          >
            <Segmented<MotionChoice>
              label="Motion"
              value={settings.motion}
              onChange={(motion) => onChange({ motion })}
              options={[
                { value: "system", label: "System" },
                { value: "reduced", label: "Reduce" },
              ]}
            />
          </Section>
        </div>

        <div className="mt-auto border-t border-[color:var(--hairline)] p-6">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-10 items-center gap-2 rounded-pill px-3 text-12 font-medium text-[color:var(--ink-3)] transition-colors duration-[var(--duration-ui)] hover:bg-[color:var(--card)] hover:text-[color:var(--ink)] focus-visible:outline-none focus-visible:shadow-focus"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Reset to defaults
          </button>
        </div>
      </div>
    </div>
  );
}
