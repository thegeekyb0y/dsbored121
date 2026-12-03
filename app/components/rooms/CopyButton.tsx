"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, TriangleAlert } from "kubai-icons-react/line";

import { copyText } from "@/lib/clipboard";
import { cn } from "@/lib/utils";

type CopyState = "idle" | "copied" | "error";

export function CopyButton({
  value,
  label,
  copiedLabel,
  toastMessage,
  onToast,
  className,
  iconOnly = false,
}: {
  value: string;
  label: string;
  copiedLabel: string;
  toastMessage: string;
  onToast: (message: string) => void;
  className?: string;
  iconOnly?: boolean;
}) {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleCopy = async () => {
    const ok = await copyText(value);
    setState(ok ? "copied" : "error");
    if (ok) onToast(toastMessage);

    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2000);
  };

  const copied = state === "copied";
  const failed = state === "error";

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={
        failed
          ? "Copy failed. Press Ctrl+C to copy."
          : copied
            ? copiedLabel
            : label
      }
      title={failed ? "Copy failed. Press Ctrl+C to copy." : undefined}
      className={cn(
        "group inline-flex h-9 items-center justify-center gap-2 rounded-pill border px-3 text-12 font-medium transition-[background-color,border-color,color,transform] duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97]",
        copied
          ? "border-[color:var(--mint)] bg-[color:var(--mint)] text-[#08233d]"
          : failed
            ? "border-[color:var(--danger)]/30 bg-[color:var(--danger)]/10 text-[color:var(--danger)]"
            : "border-[color:var(--line)] bg-[color:var(--surface-2)] text-[color:var(--ink)] hover:border-[color:var(--line-strong)]",
        iconOnly && "w-9 px-0",
        className
      )}
    >
      <span className="relative inline-flex size-4 items-center justify-center">
        <Copy
          aria-hidden="true"
          className={cn(
            "absolute size-4 transition-[transform,opacity] duration-[180ms] ease-out",
            copied || failed
              ? "rotate-45 scale-50 opacity-0"
              : "rotate-0 scale-100 opacity-100"
          )}
        />
        <Check
          aria-hidden="true"
          className={cn(
            "absolute size-4 transition-[transform,opacity] duration-[180ms] ease-out",
            copied ? "rotate-0 scale-100 opacity-100" : "-rotate-45 scale-50 opacity-0"
          )}
        />
        <TriangleAlert
          aria-hidden="true"
          className={cn(
            "absolute size-4 transition-[transform,opacity] duration-[180ms] ease-out",
            failed ? "scale-100 opacity-100" : "scale-50 opacity-0"
          )}
        />
      </span>

      {iconOnly ? null : (
        <span className="relative block h-4 overflow-hidden">
          <span
            className={cn(
              "block transition-transform duration-[180ms] ease-out",
              copied ? "-translate-y-4" : "translate-y-0"
            )}
          >
            <span className="block leading-4">
              {failed ? "Press Ctrl+C" : label}
            </span>
            <span className="block leading-4">{copiedLabel}</span>
          </span>
        </span>
      )}

      <span role="status" aria-live="polite" className="sr-only">
        {copied ? copiedLabel : failed ? "Copy failed. Press Ctrl+C to copy." : ""}
      </span>
    </button>
  );
}
