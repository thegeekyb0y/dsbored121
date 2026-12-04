"use client";

import Image from "next/image";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  ChartLine,
  LayoutDashboard,
  Palette,
  Timer,
  Users,
} from "kubai-icons-react/line";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { CustomiseDrawer } from "@/app/components/CustomiseDrawer";
import { NavStreakChip } from "@/app/components/NavStreakChip";
import { UserAvatarMenu } from "@/app/components/UserAvatarMenu";
import { clearStatsQueryCache } from "@/app/components/stats/useStatsQuery";
import {
  DEFAULT_SETTINGS,
  clearSettings,
  loadSettings,
  saveSettings,
  type Settings,
} from "@/app/lib/settings";
import {
  SettingsContext,
  SettingsUpdateContext,
} from "@/app/lib/settings-context";
import { clearStatsCache } from "@/app/lib/stats-client";
import { clearClientCache } from "@/lib/client-cache";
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
const CANVAS_CHROME = "text-white";
const CANVAS_MUTED = "text-white/75";
const CANVAS_HOVER =
  "hover:bg-white/10 hover:text-white";
const BAR_WASH =
  "bg-[linear-gradient(180deg,rgba(4,16,28,0.5),rgba(4,16,28,0))]";
const CANVAS_PILL =
  "border border-white/25 bg-white/15 backdrop-blur-md";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const userId = session?.user?.id ?? null;
  const roomsCanvas = pathname.startsWith("/rooms");
  const statsCanvas = pathname.startsWith("/stats");
  const canvas = pathname === "/dashboard" || roomsCanvas || statsCanvas;

  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const navRef = useRef<HTMLElement>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  const [customiseOpen, setCustomiseOpen] = useState(false);

  useEffect(() => {
    // Deferred so the effect body does not set state synchronously.
    const id = setTimeout(() => setSettings(loadSettings()), 0);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    // A different user (or a sign-out) must not inherit cached data.
    clearClientCache();
    clearStatsCache();
    clearStatsQueryCache();
  }, [userId]);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  // Sliding pill: measure the active link after paint and on resize.
  useEffect(() => {
    const update = () => {
      const nav = navRef.current;
      if (!nav) return;
      const el = nav.querySelector<HTMLElement>(
        `[data-active="true"]`
      );
      if (!el) return;
      setPill({ left: el.offsetLeft, width: el.offsetWidth });
    };
    const frame = requestAnimationFrame(update);
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  const updateSettings = (patch: Partial<Settings>) => {
    setSettings((current) => {
      const next = { ...current, ...patch };
      saveSettings(next);
      return next;
    });
  };

  const resetSettings = () => {
    clearSettings();
    setSettings({ ...DEFAULT_SETTINGS });
  };

  const renderAccount = (compact = false) =>
    status === "loading" ? null : session?.user ? (
      <UserAvatarMenu
        key={session.user.id ?? "user"}
        compact={compact}
        onDark={canvas}
      />
    ) : (
      <Button
        size="sm"
        variant="primary"
        onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
      >
        Sign in
      </Button>
    );

  const renderCustomise = (compact = false) => (
    <button
      type="button"
      onClick={() => setCustomiseOpen(true)}
      aria-haspopup="dialog"
      aria-expanded={customiseOpen}
      aria-label="Customise appearance"
      title="Customise"
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-pill text-12 font-medium transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus",
        compact ? "size-11 md:size-9" : "h-9 px-3",
        canvas
          ? `${CANVAS_PILL} ${CANVAS_MUTED} ${CANVAS_HOVER}`
          : "bg-surface-2 text-text-2 hover:text-text"
      )}
    >
      <Palette className="size-4" aria-hidden="true" />
      {compact ? null : <span className="hidden lg:inline">Customise</span>}
    </button>
  );

  return (
    <SettingsUpdateContext.Provider value={updateSettings}>
      <SettingsContext.Provider value={settings}>
      <div
        data-accent={settings.accent}
        data-density={settings.density}
        data-digits={settings.digits}
        data-motion={settings.motion}
        className={cn(
          "relative min-h-screen",
          canvas ? CANVAS_CHROME : "bg-bg text-text"
        )}
        style={
          roomsCanvas
            ? ({
                "--page-gradient": "var(--rooms-page-gradient)",
              } as CSSProperties)
            : undefined
        }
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
            ? `${BAR_WASH} backdrop-blur-md`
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
            ref={navRef}
            aria-label="Main"
            className={cn(
              "relative flex items-center gap-1 rounded-full p-1",
              canvas ? `${CANVAS_PILL} backdrop-blur-md` : "segment-track"
            )}
          >
            {pill ? (
              <span
                aria-hidden="true"
                className="segment-active absolute inset-y-1 left-0 rounded-full transition-[transform,width] duration-200 ease-out"
                style={{
                  width: `${pill.width}px`,
                  transform: `translateX(${pill.left}px)`,
                }}
              />
            ) : null}
            {NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-active={active ? "true" : "false"}
                  aria-current={active ? "page" : undefined}
                  className={`relative z-10 rounded-full px-4 py-2 text-14 transition-colors duration-[var(--duration-ui)] focus-visible:outline-none focus-visible:shadow-focus ${cn(
                    active
                      ? "text-white"
                      : canvas
                        ? `${CANVAS_MUTED} ${CANVAS_HOVER}`
                        : "text-ink-2 hover:text-ink"
                  )}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {canvas && status === "authenticated" ? <NavStreakChip /> : null}
            {renderCustomise()}
            <ThemeToggle
              className={cn(canvas && `${CANVAS_MUTED} ${CANVAS_HOVER}`)}
            />
            {renderAccount()}
          </div>
        </div>
      </header>

      {/* Mobile top bar */}
      <header
        style={{
          paddingTop: "env(safe-area-inset-top)",
          height: "calc(3.5rem + env(safe-area-inset-top))",
        }}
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
            className={cn("size-6", canvas && "brightness-0 invert")}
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
          {renderCustomise(true)}
          <ThemeToggle
            className={cn(canvas && `${CANVAS_MUTED} ${CANVAS_HOVER}`)}
          />
          {renderAccount(true)}
        </div>
      </header>

      <main
        id="main"
        key={userId ?? "guest"}
        className="mx-auto w-full max-w-[1760px] px-[clamp(20px,3vw,48px)] pb-28 pt-4 md:pb-12 md:pt-8"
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
                        ? "segment-active"
                        : canvas
                          ? "text-[color:var(--ink-2)] dark:text-white/70"
                          : "text-[color:var(--ink-2)]"
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span
                    className={`text-[11px] leading-none ${cn(
                      active
                        ? canvas
                          ? "font-medium text-ink dark:text-white"
                          : "font-medium text-ink"
                        : canvas
                          ? "text-ink-2 dark:text-white/60"
                          : "text-ink-2"
                    )}`}
                  >
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

        <CustomiseDrawer
          open={customiseOpen}
          onClose={() => setCustomiseOpen(false)}
          settings={settings}
          onChange={updateSettings}
          onReset={resetSettings}
        />
      </div>
      </SettingsContext.Provider>
    </SettingsUpdateContext.Provider>
  );
}
