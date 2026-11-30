"use client";

import { useState } from "react";
import { CalendarDays } from "kubai-icons-react/line";

import { TimerPanel } from "@/app/components/TimerPanel";
import TodoList from "@/app/components/TodoList";
import { StreakCard } from "@/app/components/StreakCard";
import WeeklyStatsWidget from "@/app/components/WeeklyStatsWidget";
import AuthGate from "@/app/components/AuthGate";
import { CalendarDrawer } from "@/app/components/CalendarDrawer";
import { DayCalendar } from "@/app/components/DayCalendar";
import { useMediaQuery } from "@/app/hooks/useMediaQuery";

export default function Home() {
  const [refreshStatsTrigger] = useState(0);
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

        {tabletUp && !wide ? (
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
        <aside className="dashboard-calendar-col">
          <div className="dashboard-calendar-inner">
            {wide ? <DayCalendar /> : null}
          </div>
        </aside>

        <div className="dashboard-timer">
          <TimerPanel variant="card" />
        </div>

        <div className="dashboard-rail flex flex-col gap-6">
          <AuthGate
            title="Unlock insights"
            description="See your streaks and weekly progress."
          >
            <div className="flex flex-col gap-6">
              <StreakCard />
              <WeeklyStatsWidget refreshTrigger={refreshStatsTrigger} />
            </div>
          </AuthGate>
        </div>

        <div className="dashboard-tasks">
          <AuthGate
            title="Unlock tasks"
            description="Track your assignments and deadlines."
          >
            <TodoList />
          </AuthGate>
        </div>
      </div>

      {tabletUp && !wide ? (
        <CalendarDrawer
          open={calendarOpen}
          onClose={() => setCalendarOpen(false)}
        />
      ) : null}
    </div>
  );
}
