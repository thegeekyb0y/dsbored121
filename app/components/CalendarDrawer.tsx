"use client";

import { useEffect, useRef } from "react";
import { X } from "kubai-icons-react/line";

import { DayCalendar } from "@/app/components/DayCalendar";

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function CalendarDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const panel = panelRef.current;
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);

    focusables()[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panel) return;

      const items = focusables();
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 md:block">
      <button
        type="button"
        aria-label="Close calendar"
        onClick={onClose}
        className="absolute inset-0 bg-black/40"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Day calendar"
        className="absolute inset-y-0 right-0 w-full max-w-sm overflow-y-auto border-l border-[color:var(--hairline)] bg-[color:var(--card)] p-4 dark:border-white/10"
      >
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calendar"
            className="inline-flex size-10 items-center justify-center rounded-full text-[color:var(--ink-3)] transition-colors duration-[var(--duration-ui)] hover:bg-[color:var(--tint)] hover:text-[color:var(--ink)] focus-visible:outline-none focus-visible:shadow-focus"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <DayCalendar />
      </div>
    </div>
  );
}
