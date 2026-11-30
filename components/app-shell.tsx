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

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const canvas = pathname === "/dashboard";

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const renderAccount = (compact = false) =>
    status === "loading" ? null : session?.user ? (
      <UserAvatarMenu
        variant={canvas ? "gradient" : "default"}
        compact={compact}
      />
    ) : (
      <Button
        size="sm"
        variant={canvas ? "glass" : "primary"}
        onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
      >
        Sign in
      </Button>
    );

  return (
    <div
      className={cn(
        "relative min-h-screen",
        canvas ? "text-white" : "bg-bg text-text"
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
          canvas
            ? "bg-[linear-gradient(180deg,rgba(4,16,28,0.4),rgba(4,16,28,0))] backdrop-blur-md"
            : "border-b border-line bg-bg/85 backdrop-blur-md"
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
              className={cn("size-8", canvas && "brightness-0 invert")}
              unoptimized
            />
            <span
              className={cn(
                "text-16 font-semibold tracking-tight",
                canvas ? "text-white" : "text-text"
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
                ? "border border-white/15 bg-white/15 backdrop-blur-md"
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
                      ? canvas
                        ? "bg-white text-[color:var(--ink)]"
                        : "bg-surface text-text"
                      : canvas
                        ? "text-white/75 hover:bg-white/10 hover:text-white"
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
                canvas && "text-white/80 hover:bg-white/10 hover:text-white"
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
            ? "bg-[linear-gradient(180deg,rgba(4,16,28,0.4),rgba(4,16,28,0))] text-white backdrop-blur-md"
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
            className={cn("size-6", canvas && "brightness-0 invert")}
            unoptimized
          />
          <span
            className={cn(
              "text-14 font-semibold",
              canvas ? "text-white" : "text-text"
            )}
          >
            Kraked
          </span>
        </Link>
        <div className="flex items-center gap-1">
          <ThemeToggle
            className={cn(
              canvas && "text-white/80 hover:bg-white/10 hover:text-white"
            )}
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
            ? "border-t border-white/10 bg-[#04101c]/70 backdrop-blur-lg"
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
                        ? "bg-[color:var(--accent)] text-white"
                        : canvas
                          ? "text-white/70"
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
                          ? "text-white"
                          : "text-text"
                        : canvas
                          ? "text-white/60"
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
