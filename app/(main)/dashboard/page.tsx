"use client";

import dynamic from "next/dynamic";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { CalendarDays } from "kubai-icons-react/line";

import { TimerPanel } from "@/app/components/TimerPanel";
import TodoList from "@/app/components/TodoList";
import { DashboardRail } from "@/app/components/DashboardRail";
import AuthGate from "@/app/components/AuthGate";
import { CalendarDrawer } from "@/app/components/CalendarDrawer";

import { useMediaQuery } from "@/app/hooks/useMediaQuery";

function CalendarSkeleton() {
  return (
    <div className="card-surface flex h-full flex-col rounded-[28px] bg-card p-8 shadow-card dark:border dark:border-white/6 dark:shadow-none">
      <div className="h-2.5 w-12 rounded-pill bg-[color:var(--skeleton)]" />
      <div className="mt-3 h-5 w-32 rounded-card bg-[color:var(--skeleton)]" />
      <div className="mt-8 flex flex-1 flex-col gap-5">
        {[0, 1, 2, 3, 4, 5].map((row) => (
          <div key={row} className="flex items-start gap-3">
            <span className="h-2.5 w-8 rounded-pill bg-[color:var(--skeleton)]" />
            <span className="h-px flex-1 bg-[color:var(--hairline)]" />
          </div>
        ))}
      </div>
    </div>
  );
}

const DayCalendar = dynamic(
  () =>
    import("@/app/components/DayCalendar").then((mod) => mod.DayCalendar),
  {
    ssr: false,
    loading: () => <CalendarSkeleton />,
  }
);

export default function Home() {
  const { status } = useSession();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const wide = useMediaQuery("(min-width: 1200px)");
  const tabletUp = useMediaQuery("(min-width: 700px)");

  return (
    <div className="dashboard-canvas flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-12 uppercase tracking-[0.14em] text-white/70">
            Dashboard
          </p>
          <h1 className="mt-1 text-32 font-semibold text-white">
            Your day, at a glance
          </h1>
        </div>

        {tabletUp && !wide && status === "authenticated" ? (
          <button
            type="button"
            onClick={() => setCalendarOpen(true)}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 text-14 text-white backdrop-blur-md transition-colors duration-[var(--duration-ui)] hover:bg-white/25 focus-visible:outline-none focus-visible:shadow-focus"
          >
            <CalendarDays className="size-4" aria-hidden="true" />
            Calendar
          </button>
        ) : null}
      </div>

      <div className="dashboard-grid">
        <aside className="dashboard-calendar-col reveal">
          <div className="dashboard-calendar-inner">
            {wide && status === "authenticated" ? <DayCalendar /> : null}
            {wide && status !== "authenticated" ? <CalendarSkeleton /> : null}
          </div>
        </aside>

        <div className="dashboard-timer reveal" style={{ animationDelay: "60ms" }}>
          <TimerPanel variant="card" />
        </div>

        <div className="dashboard-rail reveal" style={{ animationDelay: "120ms" }}>
          <AuthGate
            title="Unlock insights"
            description="See your streaks and weekly progress."
          >
            <DashboardRail />
          </AuthGate>
        </div>

        <div className="dashboard-tasks reveal" style={{ animationDelay: "180ms" }}>
          <AuthGate
            title="Unlock tasks"
            description="Track your assignments and deadlines."
          >
            <TodoList />
          </AuthGate>
        </div>
      </div>

      {tabletUp && !wide && status === "authenticated" ? (
        <CalendarDrawer
          open={calendarOpen}
          onClose={() => setCalendarOpen(false)}
        />
      ) : null}
    </div>
  );
}
