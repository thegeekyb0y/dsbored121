// app/components/RoomsSkeleton.tsx
import { Skeleton } from "@/components/ui/skeleton";

export function RoomsSkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          className="flex flex-col gap-3 rounded-panel border border-line bg-surface p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="mt-2 h-4 w-20" />
            </div>
            <Skeleton className="h-5 w-12 rounded-pill" />
          </div>
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-2/5" />
          <Skeleton className="mt-4 h-9 w-full" />
        </div>
      ))}
      <span className="sr-only">Loading rooms...</span>
    </div>
  );
}

export function RoomDetailSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="rounded-panel border border-line bg-surface p-6">
        <div className="flex items-center gap-3">
          <Skeleton className="size-9" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-40" />
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-28" />
        </div>
      </div>

      <div className="overflow-hidden rounded-panel border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-20" />
        </div>
        <div className="divide-y divide-line">
          {[0, 1, 2].map((item) => (
            <div key={item} className="flex items-center gap-4 px-6 py-4">
              <Skeleton className="size-10 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-8 w-20" />
            </div>
          ))}
        </div>
      </div>

      <span className="sr-only">Loading room details...</span>
    </div>
  );
}
