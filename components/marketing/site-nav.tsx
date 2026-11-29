"use client";

import Image from "next/image";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { Menu, X } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { NAV_SECTIONS, NavLinks } from "@/components/marketing/nav-links";
import { ThemeToggle } from "@/components/theme-toggle";
import { tween } from "@/lib/motion";
import { cn } from "@/lib/utils";

const DARK_CTA = "[--cta-from:#34d399] [--cta-to:#10b981] [--cta-ink:#04241a]";

export function SiteNav() {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [onDark, setOnDark] = useState(true);
  const reduce = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = scrollY.getPrevious() ?? 0;
    setHidden(!reduce && !open && y > previous && y > 120);
  });

  // The hero is always dark, so the pill switches tone once the hero's bottom
  // edge passes behind it.
  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => setOnDark(entry.isIntersecting),
      { rootMargin: "-76px 0px 0px 0px", threshold: 0 }
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 px-4 pt-3 transition-transform duration-300 ease-[var(--ease-out)]",
        hidden && "-translate-y-[130%]"
      )}
    >
      <div
        className={cn(
          "relative mx-auto flex h-14 w-full max-w-content items-center justify-between gap-4 overflow-hidden rounded-pill border px-3 backdrop-blur-xl transition-colors duration-300",
          onDark
            ? "border-white/15 bg-[#080d14]/60 text-white shadow-[0_18px_50px_-25px_rgba(0,0,0,0.9)]"
            : "border-line bg-bg/95 text-text shadow-card"
        )}
      >
        <Link href="/" className="flex items-center gap-2 pl-1">
          <Image
            src="/krakedlogo.png"
            alt="Kraked"
            width={28}
            height={28}
            className={cn("size-7", onDark && "drop-shadow-[0_0_10px_rgba(52,211,153,0.45)]")}
          />
          <span
            className={cn(
              "text-label font-semibold tracking-tight",
              onDark ? "text-white" : "text-text"
            )}
          >
            Kraked
          </span>
        </Link>

        <NavLinks className="hidden md:flex" onDark={onDark} />

        <div className="hidden items-center gap-1.5 md:flex">
          <ThemeToggle
            className={cn(
              onDark &&
                "text-white/70 hover:bg-white/10 hover:text-white"
            )}
          />
          {status === "authenticated" ? (
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ variant: "glow", size: "sm" }),
                onDark && DARK_CTA
              )}
            >
              Open app
            </Link>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                className={cn(onDark && "text-white/75 hover:bg-white/10 hover:text-white")}
                onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
              >
                Sign in
              </Button>
              <Button
                variant="glow"
                size="sm"
                className={cn(onDark && DARK_CTA)}
                onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
              >
                Get started
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className={cn(
            "inline-flex size-10 items-center justify-center rounded-pill transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus md:hidden",
            onDark ? "text-white/80 hover:bg-white/10" : "text-text-2 hover:bg-surface-2"
          )}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>

        <motion.div
          aria-hidden="true"
          style={{ scaleX: progress }}
          className="absolute inset-x-8 bottom-0 h-px origin-left bg-[linear-gradient(90deg,#34d399,#fbbf24,#818cf8)]"
        />
      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={tween.out}
            className="mx-auto w-full max-w-content overflow-hidden"
          >
            <div
              className={cn(
                "mt-2 rounded-[1.5rem] border p-4 backdrop-blur-xl",
                onDark
                  ? "border-white/15 bg-[#0a1420]/95"
                  : "border-line bg-bg/95 shadow-card"
              )}
            >
              <nav className="flex flex-col gap-1" aria-label="Mobile">
                {NAV_SECTIONS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "rounded-card px-3 py-3 text-body transition-colors duration-[var(--duration-ui)]",
                      onDark
                        ? "text-white/75 hover:bg-white/10 hover:text-white"
                        : "text-text-2 hover:bg-surface-2 hover:text-text"
                    )}
                  >
                    {link.label}
                  </a>
                ))}

                <div
                  className={cn(
                    "mt-2 flex items-center justify-between rounded-card border px-3 py-2",
                    onDark ? "border-white/12 bg-white/5" : "border-line bg-surface"
                  )}
                >
                  <span className={cn("text-label", onDark ? "text-white/70" : "text-text-2")}>
                    Appearance
                  </span>
                  <ThemeToggle
                    className={cn(
                      onDark && "text-white/70 hover:bg-white/10 hover:text-white"
                    )}
                  />
                </div>

                <Button
                  variant="glow"
                  className={cn("mt-2", onDark && DARK_CTA)}
                  onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
                >
                  {session ? "Open app" : "Get started"}
                </Button>
              </nav>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
