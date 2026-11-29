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

export function SiteNav() {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const reduce = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = scrollY.getPrevious() ?? 0;
    setHidden(!reduce && y > previous && y > 96);
  });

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
        "sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md transition-transform duration-300 ease-[var(--ease-out)]",
        hidden && "-translate-y-full"
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-content items-center justify-between gap-4 px-6">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/krakedlogo.png"
            alt="Kraked"
            width={28}
            height={28}
            className="size-7"
          />
          <span className="text-label font-semibold tracking-tight text-text">
            Kraked
          </span>
        </Link>

        <NavLinks className="hidden md:flex" />

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          {status === "authenticated" ? (
            <Link href="/dashboard" className={buttonVariants({ variant: "glow", size: "sm" })}>
              Open app
            </Link>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
              >
                Sign in
              </Button>
              <Button
                variant="glow"
                size="sm"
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
          className="inline-flex size-10 items-center justify-center rounded-card text-text-2 transition-colors duration-[var(--duration-ui)] hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus md:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <motion.div
        aria-hidden="true"
        style={{ scaleX: progress }}
        className="absolute inset-x-0 bottom-0 h-px origin-left bg-[linear-gradient(90deg,var(--accent-vivid),var(--accent-vivid-2),var(--accent-vivid-3))]"
      />

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={tween.out}
            className="overflow-hidden border-t border-line bg-bg md:hidden"
          >
            <nav className="flex flex-col gap-1 px-6 py-4" aria-label="Mobile">
              {NAV_SECTIONS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-card px-3 py-3 text-body text-text-2 transition-colors duration-[var(--duration-ui)] hover:bg-surface-2 hover:text-text"
                >
                  {link.label}
                </a>
              ))}

              <div className="mt-2 flex items-center justify-between rounded-card border border-line bg-surface px-3 py-2">
                <span className="text-label text-text-2">Appearance</span>
                <ThemeToggle />
              </div>

              <Button
                variant="glow"
                className="mt-2"
                onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
              >
                {session ? "Open app" : "Get started"}
              </Button>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
