"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

import { cn } from "@/lib/utils";

const THEME_CHANGED_EVENT = "kraked:theme-changed";

/**
 * Theme is stored in a cookie and applied on the server (root layout), so the
 * first paint is already correct and no inline script is needed under CSP.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const sync = () =>
      setDark(document.documentElement.classList.contains("dark"));

    // Deferred so the effect body does not set state synchronously.
    const id = setTimeout(sync, 0);
    window.addEventListener(THEME_CHANGED_EVENT, sync);
    return () => {
      clearTimeout(id);
      window.removeEventListener(THEME_CHANGED_EVENT, sync);
    };
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    document.cookie = `theme=${
      next ? "dark" : "light"
    }; path=/; max-age=31536000; samesite=lax`;
    window.dispatchEvent(new CustomEvent(THEME_CHANGED_EVENT));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light theme" : "Dark theme"}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-card text-text-2 transition-colors duration-200 md:size-9 hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus",
        className
      )}
    >
      <span className="relative inline-flex size-4 items-center justify-center">
        <Sun
          aria-hidden="true"
          className={cn(
            "absolute size-4 transition-[transform,opacity] duration-200 ease-out",
            dark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"
          )}
        />
        <Moon
          aria-hidden="true"
          className={cn(
            "absolute size-4 transition-[transform,opacity] duration-200 ease-out",
            dark ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"
          )}
        />
      </span>
    </button>
  );
}
