"use client";

import Image from "next/image";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "kubai-icons-react/line";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { UserAvatarMenu } from "@/app/components/UserAvatarMenu";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/timer", label: "Timer" },
  { href: "/rooms", label: "Rooms" },
  { href: "/stats", label: "Stats" },
];

export function AppShell() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-card focus:bg-surface focus:px-4 focus:py-2 focus:text-label focus:text-text focus:shadow-focus"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-content items-center justify-between gap-4 px-4 md:px-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-card focus-visible:outline-none focus-visible:shadow-focus"
          >
            <Image
              src="/krakedlogo.png"
              alt="Kraked"
              width={28}
              height={28}
              className="size-7"
              unoptimized
            />
            <span className="hidden text-label font-semibold text-text sm:inline">
              Kraked
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {NAV.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-card px-3 py-2 text-label transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus",
                    active
                      ? "bg-surface-2 text-text"
                      : "text-text-2 hover:bg-surface-2 hover:text-text"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            {status === "loading" ? null : session?.user ? (
              <UserAvatarMenu />
            ) : (
              <Button
                size="sm"
                onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
              >
                Sign in
              </Button>
            )}

            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
              className="inline-flex size-9 items-center justify-center rounded-card text-text-2 focus-visible:outline-none focus-visible:shadow-focus md:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {open ? (
          <nav
            className="border-t border-line bg-bg px-4 py-3 md:hidden"
            aria-label="Mobile"
          >
            <ul className="flex flex-col gap-1">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "block rounded-card px-3 py-3 text-body",
                      pathname === item.href
                        ? "bg-surface-2 text-text"
                        : "text-text-2 hover:bg-surface-2 hover:text-text"
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </header>
    </>
  );
}
