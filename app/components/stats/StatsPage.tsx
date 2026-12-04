"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { AlertTriangle, LogIn, RefreshCw } from "lucide-react";
import { useEffect } from "react";

import { useSettings } from "@/app/lib/settings-context";
import {
  canStepForward,
  defaultAnchor,
  formatPeriodLabel,
  isStatsRange,
  normalizeAnchor,
  parseAnchorDate,
  shiftAnchor,
  type StatsRange,
} from "@/app/lib/stats-range";
import { KpiRow } from "@/app/components/stats/KpiRow";
import { ContributionHeatmap } from "@/app/components/stats/ContributionHeatmap";
import { WeekGlance } from "@/app/components/stats/WeekGlance";
import { SubjectDonut } from "@/app/components/stats/SubjectDonut";
import { StartStopChart } from "@/app/components/stats/StartStopChart";
import { StreakPanel } from "@/app/components/stats/StreakPanel";
import { RecordsPanel } from "@/app/components/stats/RecordsPanel";
import { InsightsPanel } from "@/app/components/stats/InsightsPanel";
import { StatsHeader } from "@/app/components/stats/StatsHeader";
import { StatsPageSkeleton } from "@/app/components/stats/StatsPageSkeleton";
import { StatsCard } from "@/app/components/stats/StatsCard";
import { useStatsQuery } from "@/app/components/stats/useStatsQuery";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

function PaceChartSkeleton() {
  return (
    <StatsCard className="flex h-full min-w-0 flex-col" delay={300}>
      <div className="flex items-start justify-between gap-3">
        <Skeleton className="h-[22px] w-40" />
        <Skeleton className="h-4 w-32" />
      </div>
      <Skeleton className="mt-4 min-h-[250px] w-full flex-1 rounded-panel max-[700px]:min-h-[200px]" />
      <Skeleton className="mt-3 h-[38px] rounded-pill" />
    </StatsCard>
  );
}

function HourHistogramSkeleton() {
  return (
    <StatsCard className="flex h-full min-w-0 flex-col" delay={540}>
      <div className="flex items-start justify-between gap-3">
        <Skeleton className="h-[22px] w-40" />
        <Skeleton className="h-4 w-20" />
      </div>
      <Skeleton className="mt-4 h-[210px] w-full rounded-panel" />
      <Skeleton className="mt-2 h-[18px] w-44" />
    </StatsCard>
  );
}

const PaceChart = dynamic(
  () =>
    import("@/app/components/stats/PaceChart").then((mod) => mod.PaceChart),
  {
    ssr: false,
    loading: () => <PaceChartSkeleton />,
  }
);

const HourHistogram = dynamic(
  () =>
    import("@/app/components/stats/HourHistogram").then(
      (mod) => mod.HourHistogram
    ),
  {
    ssr: false,
    loading: () => <HourHistogramSkeleton />,
  }
);

function GuestOverlay() {
  const router = useRouter();
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stats-guest-title"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 cursor-pointer bg-[#04101c]/55 backdrop-blur-md"
        onClick={() => signIn()}
      />
      <div className="relative w-full max-w-md rounded-[28px] border border-[color:var(--line)] bg-card p-7 text-center text-ink shadow-[0_24px_60px_-24px_rgba(4,16,28,0.55)]">
        <span className="mx-auto mb-4 inline-flex size-12 items-center justify-center rounded-panel bg-[color:var(--surface-2)] text-ink-2">
          <LogIn className="size-5" aria-hidden="true" />
        </span>
        <h2 id="stats-guest-title" className="text-[22px] font-semibold">
          Unlock your insights
        </h2>
        <p className="mt-2 text-14 leading-6 text-ink-2">
          Sign in to see your study time, streaks, subjects and personal
          records from your own sessions.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => signIn()}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-pill bg-[color:var(--accent)] px-5 text-14 font-semibold text-white transition-[filter,transform] duration-150 hover:brightness-110 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.98]"
          >
            <LogIn className="size-4" aria-hidden="true" />
            Sign in to view stats
          </button>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="inline-flex h-10 items-center justify-center rounded-pill text-12 font-medium text-ink-2 transition-colors hover:bg-[color:var(--surface-2)] hover:text-ink focus-visible:outline-none focus-visible:shadow-focus"
          >
            Back to home
          </button>
        </div>
      </div>
    </div>
  );
}

function EmptyBanner() {
  return (
    <div className="flex flex-col gap-3 rounded-[20px] border border-white/20 bg-white/10 px-5 py-4 text-white backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-14 font-medium">No sessions in this range yet</p>
        <p className="mt-0.5 text-12 text-white/70">
          Start a session and your charts will fill in as you study.
        </p>
      </div>
      <Link
        href="/timer"
        className="inline-flex h-9 shrink-0 items-center justify-center rounded-pill bg-white px-4 text-12 font-semibold text-[#08233d] transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:shadow-focus"
      >
        Start a session
      </Link>
    </div>
  );
}

function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-[20px] border border-[#ffb4b4]/30 bg-[#5b1a1f]/35 px-5 py-4 text-white backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
      <p className="text-12 text-white/85">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex h-9 shrink-0 items-center justify-center rounded-pill bg-white px-4 text-12 font-semibold text-[#08233d] transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:shadow-focus"
      >
        Retry
      </button>
    </div>
  );
}

function ErrorCard({
  title,
  onRetry,
  className,
  delay = 0,
}: {
  title: string;
  onRetry: () => void;
  className?: string;
  delay?: number;
}) {
  return (
    <StatsCard
      delay={delay}
      className={cn("flex min-w-0 flex-col justify-between", className)}
    >
      <div>
        <span className="inline-flex size-9 items-center justify-center rounded-panel bg-[color:var(--surface-2)] text-ink-2">
          <AlertTriangle className="size-4" aria-hidden="true" />
        </span>
        <p className="mt-3 text-12 font-medium text-ink-2">{title}</p>
        <p className="mt-1 text-14 font-semibold text-ink">
          Couldn&apos;t load this card
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex h-8 w-fit items-center gap-1.5 rounded-pill bg-[color:var(--ink)] px-3.5 text-12 font-semibold text-[color:var(--card)] transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:shadow-focus"
      >
        <RefreshCw className="size-3.5" aria-hidden="true" />
        Retry
      </button>
    </StatsCard>
  );
}

function StatsErrorState({
  range,
  label,
  canNext,
  onRangeChange,
  onStep,
  onRetry,
}: {
  range: StatsRange;
  label: string;
  canNext: boolean;
  onRangeChange: (range: StatsRange) => void;
  onStep: (amount: number) => void;
  onRetry: () => void;
}) {
  const chartTitles = ["Contribution", "Pace vs previous period"];
  const middleTitles = ["Your week at a glance", "Study subjects"];
  const lowerTitles = ["When you start and stop", "Best time of day", "Streak"];
  const footerTitles = ["Personal records", "Insights"];

  return (
    <div className="dashboard-canvas flex w-full flex-col gap-4 sm:gap-5 tabular-nums">
      <StatsHeader
        range={range}
        label={label}
        canNext={canNext}
        onRangeChange={onRangeChange}
        onStep={onStep}
      />
      <p role="alert" className="sr-only">
        Stats could not load. Each card has a retry button.
      </p>

      <div className="grid grid-cols-2 gap-4 sm:gap-5 min-[1200px]:grid-cols-4">
        {["Today", "This week", "Selected range", "Current streak"].map(
          (title, index) => (
            <ErrorCard
              key={title}
              title={title}
              onRetry={onRetry}
              delay={index * 40}
              className="min-h-[144px]"
            />
          )
        )}
      </div>

      <div className="grid gap-4 min-[700px]:gap-5 min-[700px]:grid-cols-2 min-[1200px]:grid-cols-[1.05fr_1fr]">
        {chartTitles.map((title, index) => (
          <ErrorCard
            key={title}
            title={title}
            onRetry={onRetry}
            delay={180 + index * 40}
            className="min-h-[340px]"
          />
        ))}
      </div>

      <div className="grid gap-4 min-[700px]:gap-5 min-[700px]:grid-cols-2 min-[1200px]:grid-cols-[1.05fr_1fr]">
        {middleTitles.map((title, index) => (
          <ErrorCard
            key={title}
            title={title}
            onRetry={onRetry}
            delay={280 + index * 40}
            className="min-h-[320px]"
          />
        ))}
      </div>

      <div className="grid gap-4 min-[700px]:gap-5 min-[700px]:grid-cols-2 min-[1200px]:grid-cols-3">
        {lowerTitles.map((title, index) => (
          <ErrorCard
            key={title}
            title={title}
            onRetry={onRetry}
            delay={360 + index * 40}
            className="min-h-[300px]"
          />
        ))}
      </div>

      <div className="grid gap-4 min-[700px]:gap-5 min-[700px]:grid-cols-2">
        {footerTitles.map((title, index) => (
          <ErrorCard
            key={title}
            title={title}
            onRetry={onRetry}
            delay={480 + index * 40}
            className="min-h-[220px]"
          />
        ))}
      </div>
    </div>
  );
}

export default function StatsPage() {
  const { status } = useSession();
  const router = useRouter();
  const search = useSearchParams();
  const { streakThreshold } = useSettings();

  const range: StatsRange = isStatsRange(search.get("range"))
    ? (search.get("range") as StatsRange)
    : "month";
  const rawDate = search.get("date");
  const anchor = parseAnchorDate(range, rawDate)
    ? normalizeAnchor(range, rawDate)
    : defaultAnchor(range);
  const label = formatPeriodLabel(
    range,
    parseAnchorDate(range, anchor) ?? new Date()
  );
  const canNext = canStepForward(range, anchor);

  const { data, error, loading, fetching, retry } = useStatsQuery(
    range,
    anchor,
    streakThreshold,
    status === "authenticated"
  );

  useEffect(() => {
    const validRange = isStatsRange(search.get("range"));
    const validDate = parseAnchorDate(range, search.get("date")) !== null;
    if (validRange && validDate) return;

    // Canonicalise the default view without adding a history entry, so the
    // range and anchor are always shareable and Back keeps working.
    router.replace(`/stats?range=${range}&date=${anchor}`, { scroll: false });
  }, [anchor, range, router, search]);

  const goToRange = (next: StatsRange) => {
    const nextAnchor = defaultAnchor(next);
    router.push(`/stats?range=${next}&date=${nextAnchor}`, { scroll: false });
  };

  const goToStep = (amount: number) => {
    if (amount > 0 && !canNext) return;
    const nextAnchor = shiftAnchor(range, anchor, amount);
    router.push(`/stats?range=${range}&date=${nextAnchor}`, {
      scroll: false,
    });
  };

  if (status === "loading") {
    return <StatsPageSkeleton />;
  }

  if (status === "unauthenticated") {
    return (
      <>
        <StatsPageSkeleton />
        <GuestOverlay />
      </>
    );
  }

  if (loading && !data) {
    return <StatsPageSkeleton />;
  }

  const stale =
    data !== null &&
    (data.range !== range ||
      data.anchor !== anchor ||
      data.streak.thresholdHours !== streakThreshold);

  if (error && (!data || stale)) {
    return (
      <StatsErrorState
        range={range}
        label={label}
        canNext={canNext}
        onRangeChange={goToRange}
        onStep={goToStep}
        onRetry={retry}
      />
    );
  }

  if (!data) {
    return <StatsPageSkeleton />;
  }

  return (
    <div
      className="dashboard-canvas flex w-full flex-col gap-4 sm:gap-5 tabular-nums"
      aria-busy={fetching}
    >
      <StatsHeader
        range={range}
        label={label}
        canNext={canNext}
        onRangeChange={goToRange}
        onStep={goToStep}
      />

      {fetching ? (
        <span className="sr-only" role="status" aria-live="polite">
          Updating stats
        </span>
      ) : null}

      {!data.hasSessions ? <EmptyBanner /> : null}

      {error ? <ErrorBanner message={error} onRetry={retry} /> : null}

      <KpiRow data={data} />

      <div className="grid gap-4 min-[700px]:gap-5 min-[700px]:grid-cols-2 min-[1200px]:grid-cols-[1.05fr_1fr]">
        <ContributionHeatmap contribution={data.contribution} />
        <PaceChart data={data} />
      </div>

      <div className="grid gap-4 min-[700px]:gap-5 min-[700px]:grid-cols-2 min-[1200px]:grid-cols-[1.05fr_1fr]">
        <WeekGlance data={data} />
        <SubjectDonut data={data} />
      </div>

      <div className="grid gap-4 min-[700px]:gap-5 min-[700px]:grid-cols-2 min-[1200px]:grid-cols-3">
        <StartStopChart data={data} />
        <HourHistogram data={data} />
        <StreakPanel data={data} />
      </div>

      <div className="grid gap-4 min-[700px]:gap-5 min-[700px]:grid-cols-2">
        <RecordsPanel data={data} />
        <InsightsPanel data={data} />
      </div>
    </div>
  );
}
