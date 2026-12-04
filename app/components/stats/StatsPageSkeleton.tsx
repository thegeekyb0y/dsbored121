"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { StatsCard } from "@/app/components/stats/StatsCard";

function BlockSkeleton({ className }: { className?: string }) {
  return (
    <Skeleton
      className={`bg-[color:var(--skeleton)] motion-reduce:animate-none ${className ?? ""}`}
    />
  );
}

export function StatsPageSkeleton() {
  return (
    <div className="dashboard-canvas flex flex-col gap-8" aria-busy="true">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <BlockSkeleton className="h-10 w-32" />
          <BlockSkeleton className="mt-3 h-4 w-64 max-w-full" />
        </div>
        <div className="flex gap-3">
          <BlockSkeleton className="h-10 w-64 rounded-pill" />
          <BlockSkeleton className="h-10 w-36 rounded-pill" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-5 min-[1200px]:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <StatsCard key={index} delay={index * 40} className="h-[144px]">
            <div className="flex items-center justify-between">
              <BlockSkeleton className="h-3 w-20" />
              <BlockSkeleton className="h-8 w-24" />
            </div>
            <BlockSkeleton className="mt-5 h-9 w-28" />
            <BlockSkeleton className="mt-3 h-3 w-32" />
          </StatsCard>
        ))}
      </div>

      <div className="grid gap-5 min-[700px]:grid-cols-2 min-[1200px]:grid-cols-[1.05fr_1fr]">
        <StatsCard>
          <div className="flex justify-between">
            <BlockSkeleton className="h-4 w-28" />
            <BlockSkeleton className="h-3 w-24" />
          </div>
          <div className="mt-5 grid grid-cols-7 gap-2">
            {Array.from({ length: 35 }, (_, index) => (
              <BlockSkeleton key={index} className="aspect-[1.7/1] min-h-[38px] rounded-[10px]" />
            ))}
          </div>
        </StatsCard>
        <StatsCard>
          <div className="flex justify-between">
            <BlockSkeleton className="h-4 w-36" />
            <BlockSkeleton className="h-3 w-28" />
          </div>
          <BlockSkeleton className="mt-5 h-[250px] rounded-panel" />
          <BlockSkeleton className="mt-4 h-9 rounded-pill" />
        </StatsCard>
      </div>

      <div className="grid gap-5 min-[700px]:grid-cols-2 min-[1200px]:grid-cols-[1.05fr_1fr]">
        <StatsCard>
          <BlockSkeleton className="h-4 w-44" />
          <div className="mt-5 flex flex-col gap-2">
            {Array.from({ length: 7 }, (_, index) => (
              <BlockSkeleton key={index} className="h-7 rounded-[7px]" />
            ))}
          </div>
        </StatsCard>
        <StatsCard>
          <BlockSkeleton className="h-4 w-32" />
          <div className="mt-5 flex gap-4">
            <BlockSkeleton className="size-52 rounded-full" />
            <div className="flex-1 space-y-3">
              {Array.from({ length: 4 }, (_, index) => (
                <BlockSkeleton key={index} className="h-9" />
              ))}
            </div>
          </div>
        </StatsCard>
      </div>

      <div className="grid gap-5 min-[700px]:grid-cols-2 min-[1200px]:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <StatsCard key={index}>
            <BlockSkeleton className="h-4 w-36" />
            <BlockSkeleton className="mt-4 h-[210px] rounded-panel" />
            <BlockSkeleton className="mt-4 h-8" />
          </StatsCard>
        ))}
      </div>

      <div className="grid gap-5 min-[700px]:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <StatsCard key={index}>
            <BlockSkeleton className="h-4 w-36" />
            <div className="mt-4 space-y-3">
              {Array.from({ length: 4 }, (_, row) => (
                <BlockSkeleton key={row} className="h-9" />
              ))}
            </div>
          </StatsCard>
        ))}
      </div>
    </div>
  );
}
