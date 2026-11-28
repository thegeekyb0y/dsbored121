"use client";

import { useState } from "react";

import TimerPage from "@/app/(main)/timer/page";
import TodoList from "@/app/components/TodoList";
import WeeklyStatsWidget from "@/app/components/WeeklyStatsWidget";
import AuthGate from "@/app/components/AuthGate";

export default function Home() {
  const [refreshStatsTrigger] = useState(0);

  return (
    <main className="flex flex-col gap-8 pb-12">
      <section>
        <TimerPage />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AuthGate
            title="Unlock tasks"
            description="Track your assignments and deadlines."
          >
            <TodoList />
          </AuthGate>
        </div>

        <div>
          <AuthGate
            title="Unlock insights"
            description="See your weekly study progress visualized."
          >
            <WeeklyStatsWidget refreshTrigger={refreshStatsTrigger} />
          </AuthGate>
        </div>
      </section>
    </main>
  );
}
