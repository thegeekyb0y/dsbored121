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
import { Github } from "lucide-react";
import { Menu, X } from "kubai-icons-react/line";

import { Button, buttonVariants } from "@/components/ui/button";
import { NAV_SECTIONS, NavLinks } from "@/components/marketing/nav-links";
import { tween } from "@/lib/motion";
import { cn } from "@/lib/utils";

const DARK_CTA = "[--cta-from:#34d399] [--cta-to:#10b981] [--cta-ink:#04241a]";
const HERO_LINK_TONE =
  "text-[color:var(--hero-nav-ink-soft)] hover:bg-[color:var(--hero-nav-hover)] hover:text-[color:var(--hero-nav-ink)]";

export function SiteNav({ stars }: { stars?: number | null }) {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [overHero, setOverHero] = useState(true);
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

  // The pill switches tone once the hero's bottom edge passes behind it. The
  // colours themselves come from CSS variables, because the hero is dark at
  // the top in light mode and pale in dark mode.
  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => setOverHero(entry.isIntersecting),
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
          "relative mx-auto flex h-14 w-full max-w-4xl items-center justify-between gap-3 overflow-hidden rounded-pill border px-3 backdrop-blur-xl transition-colors duration-300",
          overHero
            ? "border-[color:var(--hero-nav-border)] bg-[color:var(--hero-nav-bg)] text-[color:var(--hero-nav-ink)]"
            : "border-line bg-bg/95 text-text"
        )}
      >
        <Link href="/" className="flex items-center gap-2 pl-1">
          <Image
            src="/krakedlogo.png"
            alt="Kraked"
            width={28}
            height={28}
            className={cn("size-7", overHero && "brightness-0 invert")}
          />
          <span
            className={cn(
              "text-label font-semibold tracking-tight",
              overHero ? "text-[color:var(--hero-nav-ink)]" : "text-text"
            )}
          >
            Kraked
          </span>
        </Link>

        <NavLinks className="hidden md:flex" overHero={overHero} />

        <div className="hidden items-center gap-1.5 md:flex">
          <a
            href="https://github.com/thegeekyb0y/dsbored121"
            target="_blank"
            rel="noreferrer"
            title="Star Kraked on GitHub"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1.5 text-mono transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus",
              overHero
                ? "text-[color:var(--hero-nav-ink-soft)] hover:bg-[color:var(--hero-nav-hover)] hover:text-[color:var(--hero-nav-ink)]"
                : "text-text-2 hover:bg-surface-2 hover:text-text"
            )}
          >
            <Github className="size-4" aria-hidden="true" />
            {typeof stars === "number" ? (
              <span className="tabular-nums" aria-label={`${stars} GitHub stars`}>
                {stars}
              </span>
            ) : null}
          </a>
          {status === "authenticated" ? (
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ variant: "glow", size: "sm" }),
                overHero && DARK_CTA
              )}
            >
              Open app
            </Link>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                className={cn(overHero && HERO_LINK_TONE)}
                onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
              >
                Sign in
              </Button>
              <Button
                variant="glow"
                size="sm"
                className={cn(overHero && DARK_CTA)}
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
            overHero
              ? "text-[color:var(--hero-nav-ink)] hover:bg-[color:var(--hero-nav-hover)]"
              : "text-text-2 hover:bg-surface-2"
          )}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>

        <motion.div
          aria-hidden="true"
          style={{ scaleX: progress }}
          className={cn(
            "absolute inset-x-8 bottom-0 h-px origin-left",
            overHero
              ? "bg-[color:var(--hero-nav-accent)]"
              : "bg-[color:var(--ocean-500)]"
          )}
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
            className="mx-auto w-full max-w-4xl overflow-hidden"
          >
            <div
              className={cn(
                "mt-2 rounded-[1.5rem] border p-4",
                overHero
                  ? "border-[color:var(--hero-nav-border)] bg-[color:var(--hero-menu-bg)]"
                  : "border-line bg-bg/95"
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
                      overHero
                        ? HERO_LINK_TONE
                        : "text-text-2 hover:bg-surface-2 hover:text-text"
                    )}
                  >
                    {link.label}
                  </a>
                ))}

                <Button
                  variant="glow"
                  className={cn("mt-2", overHero && DARK_CTA)}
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
