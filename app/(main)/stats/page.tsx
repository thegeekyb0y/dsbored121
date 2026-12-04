import type { Metadata } from "next";
import { Suspense } from "react";

import StatsPage from "@/app/components/stats/StatsPage";
import { StatsPageSkeleton } from "@/app/components/stats/StatsPageSkeleton";

export const metadata: Metadata = {
  title: "Stats - Kraked",
  description:
    "Your study time, streaks, subjects, pace and personal records.",
};

export default function Page() {
  return (
    <Suspense fallback={<StatsPageSkeleton />}>
      <StatsPage />
    </Suspense>
  );
}
