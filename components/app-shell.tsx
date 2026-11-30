"use client";

import Image from "next/image";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  ChartLine,
  LayoutDashboard,
  Timer,
  Users,
} from "kubai-icons-react/line";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { UserAvatarMenu } from "@/app/components/UserAvatarMenu";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/timer", label: "Timer", icon: Timer },
  { href: "/rooms", label: "Rooms", icon: Users },
  { href: "/stats", label: "Stats", icon: ChartLine },
];

/**
 * The dashboard sits on the Ocean canvas, so its chrome follows the theme:
 * ink on the light wash, white on the dark one. Everything else keeps the
 * neutral app surface.
 */
const CANVAS_CHROME = "text-[color:var(--ink)] dark:text-white";
const CANVAS_MUTED =
  "text-[color:var(--ink-2)] dark:text-white/75";
const CANVAS_HOVER =
  "hover:bg-white/70 hover:text-[color:var(--ink)] dark:hover:bg-white/10 dark:hover:text-white";
const BAR_WASH =
  "bg-[linear-gradient(180deg,rgba(255,255,255,0.9),rgba(255,255,255,0))] dark:bg-[linear-gradient(180deg,rgba(4,16,28,0.6),rgba(4,16,28,0))]";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const canvas = pathname === "/dashboard";

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const renderAccount = (compact = false) =>
    status === "loading" ? null : session?.user ? (
      <UserAvatarMenu compact={compact} />
    ) : (
      <Button
        size="sm"
        variant="primary"
        onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
      >
        Sign in
      </Button>
    );

  return (
    <div
      className={cn(
        "relative min-h-screen",
        canvas ? CANVAS_CHROME : "bg-bg text-text"
      )}
    >
      {canvas ? (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 -z-10"
            style={{ backgroundImage: "var(--page-gradient)" }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 -z-10"
            style={{ backgroundImage: "var(--page-glow)" }}
          />
        </>
      ) : null}

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-card focus:bg-white focus:px-4 focus:py-2 focus:text-label focus:text-[color:var(--ink)] focus:shadow-focus"
      >
        Skip to content
      </a>

      {/* Desktop / tablet top nav */}
      <header
        className={cn(
          "sticky top-0 z-40 hidden md:block",
          canvas ? `${BAR_WASH} backdrop-blur-md` : "border-b border-line bg-bg/85 backdrop-blur-md"
        )}
      >
        <div className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center justify-between gap-4 px-8">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-card focus-visible:outline-none focus-visible:shadow-focus"
          >
            <Image
              src="/krakedlogo.png"
              alt="Kraked"
              width={32}
              height={32}
              className={cn("size-8", canvas && "dark:brightness-0 dark:invert")}
              unoptimized
            />
            <span
              className={cn(
                "text-16 font-semibold tracking-tight",
                canvas ? CANVAS_CHROME : "text-text"
              )}
            >
              Kraked
            </span>
          </Link>

          <nav
            aria-label="Main"
            className={cn(
              "flex items-center gap-1 rounded-full p-1",
              canvas
                ? "border border-[color:var(--hairline)] bg-white/75 backdrop-blur-md dark:border-white/12 dark:bg-white/10"
                : "bg-surface-2"
            )}
          >
            {NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-full px-4 py-2 text-14 transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus",
                    active
                      ? "bg-[color:var(--azure)] text-white"
                      : canvas
                        ? `${CANVAS_MUTED} ${CANVAS_HOVER}`
                        : "text-text-2 hover:bg-surface hover:text-text"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle
              className={cn(
                canvas && `${CANVAS_MUTED} ${CANVAS_HOVER}`
              )}
            />
            {renderAccount()}
          </div>
        </div>
      </header>

      {/* Mobile top bar */}
      <header
        className={cn(
          "sticky top-0 z-40 flex h-14 items-center justify-between gap-3 px-4 md:hidden",
          canvas
            ? `${BAR_WASH} ${CANVAS_CHROME} backdrop-blur-md`
            : "border-b border-line bg-bg/85 backdrop-blur-md"
        )}
      >
        <Link
          href="/dashboard"
          className="flex items-center gap-2 rounded-card focus-visible:outline-none focus-visible:shadow-focus"
        >
          <Image
            src="/krakedlogo.png"
            alt="Kraked"
            width={26}
            height={26}
            className={cn("size-6", canvas && "dark:brightness-0 dark:invert")}
            unoptimized
          />
          <span
            className={cn(
              "text-14 font-semibold",
              canvas ? CANVAS_CHROME : "text-text"
            )}
          >
            Kraked
          </span>
        </Link>
        <div className="flex items-center gap-1">
          <ThemeToggle
            className={cn(canvas && `${CANVAS_MUTED} ${CANVAS_HOVER}`)}
          />
          {renderAccount(true)}
        </div>
      </header>

      <main
        id="main"
        className="mx-auto w-full max-w-[1440px] px-4 pb-28 pt-4 md:px-8 md:pb-12 md:pt-8"
      >
        {children}
      </main>

      {/* Mobile bottom tabs */}
      <nav
        aria-label="Mobile"
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 md:hidden",
          canvas
            ? "border-t border-[color:var(--hairline)] bg-white/90 backdrop-blur-lg dark:border-white/10 dark:bg-[#04101c]/70"
            : "border-t border-line bg-bg/90 backdrop-blur-lg"
        )}
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="flex h-16 items-center justify-around px-1">
          {NAV.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className="flex min-w-14 flex-col items-center gap-1 rounded-card px-2 py-1 focus-visible:outline-none focus-visible:shadow-focus"
                >
                  <span
                    className={cn(
                      "inline-flex size-8 items-center justify-center rounded-full transition-colors duration-[var(--duration-ui)]",
                      active
                        ? "bg-[color:var(--azure)] text-white"
                        : canvas
                          ? "text-[color:var(--ink-3)] dark:text-white/70"
                          : "text-text-2"
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span
                    className={cn(
                      "text-[11px] leading-none",
                      active
                        ? canvas
                          ? "font-medium text-[color:var(--ink)] dark:text-white"
                          : "text-text"
                        : canvas
                          ? "text-[color:var(--ink-3)] dark:text-white/60"
                          : "text-text-3"
                    )}
                  >
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
