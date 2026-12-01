"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "kubai-icons-react/line";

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

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? copiedLabel : label}
      className={cn(
        "group inline-flex h-9 items-center justify-center gap-2 rounded-pill px-3 text-12 font-medium transition-[background-color,color,transform] duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97]",
        copied
          ? "bg-[color:var(--mint)] text-[#08233d]"
          : "bg-[color:var(--tint)] text-ink-2 hover:text-ink dark:bg-white/10 dark:text-white/80 dark:hover:text-white",
        iconOnly && "w-9 px-0",
        className
      )}
    >
      <span className="relative inline-flex size-4 items-center justify-center">
        <Copy
          aria-hidden="true"
          className={cn(
            "absolute size-4 transition-[transform,opacity] duration-[180ms] ease-out",
            copied ? "rotate-45 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"
          )}
        />
        <Check
          aria-hidden="true"
          className={cn(
            "absolute size-4 transition-[transform,opacity] duration-[180ms] ease-out",
            copied ? "rotate-0 scale-100 opacity-100" : "-rotate-45 scale-50 opacity-0"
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
              {state === "error" ? "Press Ctrl+C" : label}
            </span>
            <span className="block leading-4">{copiedLabel}</span>
          </span>
        </span>
      )}
    </button>
  );
}
