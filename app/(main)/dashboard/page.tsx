"use client";

import { useState } from "react";
import { CalendarDays } from "kubai-icons-react/line";

import TimerPage from "@/app/(main)/timer/page";
import TodoList from "@/app/components/TodoList";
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
          <p className="text-12 uppercase tracking-[0.14em] text-white/60">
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
            className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-white/15 px-4 text-14 text-white backdrop-blur-md transition-colors duration-[var(--duration-ui)] hover:bg-white/20 focus-visible:outline-none focus-visible:shadow-focus"
          >
            <CalendarDays className="size-4" aria-hidden="true" />
            Calendar
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[320px_minmax(0,1fr)_300px]">
        <aside className="hidden xl:block">
          {wide ? <DayCalendar /> : null}
        </aside>

        <div className="flex min-w-0 flex-col gap-6">
          <div className="min-w-0 [&>div>header]:hidden [&>div]:min-w-0">
            <TimerPage />
          </div>

          <AuthGate
            title="Unlock tasks"
            description="Track your assignments and deadlines."
          >
            <TodoList />
          </AuthGate>
        </div>

        <aside className="flex flex-col gap-6 self-start">
          <AuthGate
            title="Unlock insights"
            description="See your weekly study progress visualized."
          >
            <WeeklyStatsWidget refreshTrigger={refreshStatsTrigger} />
          </AuthGate>
        </aside>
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
