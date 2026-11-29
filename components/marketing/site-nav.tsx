"use client";

import Image from "next/image";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { Menu, X } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#faq", label: "FAQ" },
];

export function SiteNav() {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();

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

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md transition-transform duration-300 ease-[var(--ease-out)]",
        hidden && "-translate-y-full"
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-content items-center justify-between px-6">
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

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-card px-3 py-2 text-label text-text-2 transition-colors duration-[var(--duration-ui)] hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          {status === "authenticated" ? (
            <Link
              href="/dashboard"
              className={buttonVariants({ size: "sm" })}
            >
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
          className="inline-flex size-10 items-center justify-center rounded-card text-text-2 focus-visible:outline-none focus-visible:shadow-focus md:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <div
        className={cn(
          "border-t border-line bg-bg md:hidden",
          open ? "block" : "hidden"
        )}
      >
        <nav className="flex flex-col gap-1 px-6 py-4" aria-label="Mobile">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded-card px-3 py-3 text-body text-text-2 hover:bg-surface-2 hover:text-text"
            >
              {link.label}
            </a>
          ))}
          <Button
            className="mt-2"
            onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
          >
            {session ? "Open app" : "Get started"}
          </Button>
        </nav>
      </div>
    </header>
  );
}
