import { Skeleton } from '@ui/skeleton';

const SKELETON_CARDS = 5;

function EmployeeCardSkeleton() {
  return (
    <div className="bg-card rounded-xl border shadow-sm">
      <div className="flex items-center gap-3 p-4">
        <Skeleton className="size-10 rounded-full" />
        <div className="min-w-0 flex-1">
          <Skeleton className="h-4 w-32" />
        </div>
        <Skeleton className="size-8 rounded-lg" />
      </div>

      <div className="grid grid-cols-4 divide-x border-t">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-1.5 px-2 py-3">
            <Skeleton className="h-3 w-10" />
            <Skeleton className="h-4 w-8" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TeamReportCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
      {Array.from({ length: SKELETON_CARDS }).map((_, i) => (
        <EmployeeCardSkeleton key={i} />
      ))}
    </div>
  );
}
