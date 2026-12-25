import { Skeleton } from "@/components/ui/skeleton";

function SkeletonPanel() {
  return (
    <div className="space-y-4 border border-slate-200 bg-white p-4">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
}

export function ActionableFindingsSkeleton() {
  return (
    <section className="space-y-3" aria-label="Loading actionable findings">
      <div className="grid gap-3 md:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="space-y-3 border border-slate-200 bg-white p-4"
          >
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-14" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <SkeletonPanel key={index} />
        ))}
      </div>
    </section>
  );
}
