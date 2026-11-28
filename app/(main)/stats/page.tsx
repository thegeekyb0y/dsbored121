"use client";

import { useSession, signIn } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, LogIn } from "lucide-react";

import WeeklyChart from "@/app/components/WeeklyChart";
import SubjectPieChart from "@/app/components/SubjectPie";
import ActivityHeatmap from "@/app/components/ActivityComponent";
import { DUMMY_STATS, StatsData } from "@/lib/dummystats";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function StatTile({
  label,
  minutes,
  sessions,
}: {
  label: string;
  minutes: number;
  sessions: number;
}) {
  return (
    <Card className="gap-2 py-5">
      <CardContent className="flex flex-col gap-1">
        <p className="text-label text-text-3">{label}</p>
        <p className="font-mono text-3xl font-semibold tabular-nums text-text">
          {minutes}
          <span className="ml-1 text-label text-text-2">min</span>
        </p>
        <p className="text-mono text-text-3">
          {sessions} {sessions === 1 ? "session" : "sessions"}
        </p>
      </CardContent>
    </Card>
  );
}

export default function StatsPage() {
  const { status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (status === "unauthenticated") {
      setStats(DUMMY_STATS);
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    if (status !== "authenticated") return;

    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const response = await fetch("/api/sessions/stats");
        if (!response.ok) throw new Error("Failed to fetch");
        const data = await response.json();
        if (!cancelled) setStats(data);
      } catch {
        if (!cancelled) setError("Failed to load stats");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [status]);

  const isGuest = status === "unauthenticated";

  if (status === "loading" || (loading && !isGuest)) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-52" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-28 rounded-panel" />
          <Skeleton className="h-28 rounded-panel" />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-64 rounded-panel" />
          <Skeleton className="h-64 rounded-panel" />
        </div>
      </div>
    );
  }

  if (error && !isGuest) {
    return (
      <div className="mx-auto max-w-md rounded-panel border border-line bg-surface p-8 text-center">
        <h1 className="text-title font-semibold text-text">
          Stats unavailable
        </h1>
        <p className="mt-2 text-body text-text-2">{error}</p>
        <Button className="mt-6" onClick={() => router.refresh()}>
          Try again
        </Button>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="relative flex flex-col gap-8">
      {isGuest ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <button
            type="button"
            aria-label="Sign in"
            className="absolute inset-0 cursor-pointer bg-black/50 backdrop-blur-sm"
            onClick={() => signIn()}
          />
          <div className="relative w-full max-w-md rounded-panel border border-line bg-surface p-8 text-center shadow-lift">
            <span className="mx-auto mb-4 inline-flex size-12 items-center justify-center rounded-panel bg-surface-2 text-text-2">
              <LogIn className="size-5" />
            </span>
            <h2 className="text-title font-semibold text-text">
              Unlock your insights
            </h2>
            <p className="mt-2 text-body text-text-2">
              Sign in to track streaks, subject splits and weekly trends from
              your own sessions.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <Button onClick={() => signIn()}>
                <LogIn /> Sign in to view stats
              </Button>
              <Button variant="ghost" onClick={() => router.push("/")}>
                Back to home
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      <div
        className={
          isGuest
            ? "pointer-events-none flex flex-col gap-8 opacity-60 blur-sm select-none"
            : "flex flex-col gap-8"
        }
      >
        <header className="flex items-end justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Back"
              onClick={() => router.back()}
              className="inline-flex size-9 items-center justify-center rounded-card text-text-2 transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              <ArrowLeft className="size-5" />
            </button>
            <h1 className="text-display-2 font-semibold text-text">Your stats</h1>
          </div>
          <Image
            src="/statsfocus.jpg"
            alt=""
            width={400}
            height={400}
            className="hidden size-24 rounded-panel object-cover opacity-90 md:block"
            priority
          />
        </header>

        <div className="grid grid-cols-2 gap-4">
          <StatTile
            label="Today"
            minutes={stats.today.totalMinutes}
            sessions={stats.today.sessionCount}
          />
          <StatTile
            label="This week"
            minutes={stats.week.totalMinutes}
            sessions={stats.week.sessionCount}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <WeeklyChart data={stats.dailyData || []} />
          <SubjectPieChart data={stats.bySubject} />
        </div>

        <ActivityHeatmap
          data={stats.monthActivity || []}
          insights={stats.insights}
        />
      </div>
    </div>
  );
}
