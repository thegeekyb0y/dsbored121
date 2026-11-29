"use client";

import Image from "next/image";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  ChartLine,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Timer,
  User,
  Users,
  X,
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
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);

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

  const renderNav = (onNavigate?: () => void, wide = true) => (
    <nav className="flex flex-1 flex-col gap-1 px-2 py-4" aria-label="Main">
      {NAV.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(item.href + "/");
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            title={wide ? undefined : item.label}
            className={cn(
              "relative flex items-center gap-3 rounded-card py-2.5 text-label transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus",
              wide ? "px-3" : "justify-center px-0",
              active
                ? "bg-surface-2 text-text"
                : "text-text-2 hover:bg-surface-2 hover:text-text"
            )}
          >
            {active ? (
              <span
                aria-hidden="true"
                className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-[color:var(--accent-brand)]"
              />
            ) : null}
            <Icon className="size-5 shrink-0" aria-hidden="true" />
            {wide ? <span className="truncate">{item.label}</span> : null}
          </Link>
        );
      })}
    </nav>
  );

  const renderAccount = (wide = true) => {
    if (status === "loading") return null;

    if (session?.user) {
      return wide ? (
        <UserAvatarMenu />
      ) : (
        <Link
          href="/profile"
          aria-label="Profile"
          title="Profile"
          className="inline-flex size-9 items-center justify-center rounded-card text-text-2 transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
        >
          <User className="size-4" aria-hidden="true" />
        </Link>
      );
    }

    return wide ? (
      <Button size="sm" onClick={() => signIn("google", { callbackUrl: "/dashboard" })}>
        Sign in
      </Button>
    ) : (
      <Link
        href="/login"
        aria-label="Sign in"
        title="Sign in"
        className="inline-flex size-9 items-center justify-center rounded-card text-text-2 transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
      >
        <User className="size-4" aria-hidden="true" />
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-bg text-text">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-card focus:bg-surface focus:px-4 focus:py-2 focus:text-label focus:text-text focus:shadow-focus"
      >
        Skip to content
      </a>

      {/* Desktop rail */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-line bg-bg transition-[width] duration-300 ease-[var(--ease-out)] md:flex",
          collapsed ? "w-[4.5rem]" : "w-60"
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center border-b border-line",
            collapsed ? "justify-center px-0" : "px-4"
          )}
        >
          <Link
            href="/dashboard"
            className="flex items-center gap-2 overflow-hidden rounded-card focus-visible:outline-none focus-visible:shadow-focus"
          >
            <Image
              src="/krakedlogo.png"
              alt="Kraked"
              width={28}
              height={28}
              className="size-7 shrink-0 dark:brightness-0 dark:invert"
              unoptimized
            />
            {collapsed ? null : (
              <span className="text-label font-semibold text-text">Kraked</span>
            )}
          </Link>
        </div>

        {renderNav(undefined, !collapsed)}

        <div
          className={cn(
            "flex flex-col gap-2 border-t border-line p-2",
            collapsed ? "items-center" : ""
          )}
        >
          {!collapsed && session?.user ? (
            <div className="px-1">{renderAccount(true)}</div>
          ) : null}

          <div
            className={cn(
              "flex items-center gap-1",
              collapsed ? "flex-col" : "justify-between px-1"
            )}
          >
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setCollapsed((value) => !value)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-pressed={collapsed}
              className="inline-flex size-9 items-center justify-center rounded-card text-text-2 transition-colors duration-[var(--duration-ui)] hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              {collapsed ? (
                <PanelLeftOpen className="size-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-bg/85 px-4 backdrop-blur-md md:hidden">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 rounded-card focus-visible:outline-none focus-visible:shadow-focus"
        >
          <Image
            src="/krakedlogo.png"
            alt="Kraked"
            width={26}
            height={26}
            className="size-6 dark:brightness-0 dark:invert"
            unoptimized
          />
          <span className="text-label font-semibold text-text">Kraked</span>
        </Link>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className="inline-flex size-9 items-center justify-center rounded-card text-text-2 transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      {open ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/40"
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-line bg-bg">
            <div className="flex h-16 items-center justify-between border-b border-line px-4">
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-card focus-visible:outline-none focus-visible:shadow-focus"
              >
                <Image
                  src="/krakedlogo.png"
                  alt="Kraked"
                  width={26}
                  height={26}
                  className="size-6 dark:brightness-0 dark:invert"
                  unoptimized
                />
                <span className="text-label font-semibold text-text">
                  Kraked
                </span>
              </Link>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className="inline-flex size-9 items-center justify-center rounded-card text-text-2 transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            {renderNav(() => setOpen(false), true)}

            <div className="mt-auto flex items-center justify-between gap-2 border-t border-line p-3">
              {renderAccount(true)}
              <ThemeToggle />
            </div>
          </aside>
        </div>
      ) : null}

      <div
        className={cn(
          "transition-[padding] duration-300 ease-[var(--ease-out)]",
          collapsed ? "md:pl-[4.5rem]" : "md:pl-60"
        )}
      >
        <main
          id="main"
          className="mx-auto w-full max-w-content px-4 py-8 md:px-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
