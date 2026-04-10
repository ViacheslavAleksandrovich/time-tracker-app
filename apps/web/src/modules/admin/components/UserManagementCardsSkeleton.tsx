import { Skeleton } from '@ui/skeleton';

const SKELETON_CARDS = 6;

function UserCardSkeleton() {
  return (
    <div className="rounded-lg border p-4">
      <div className="flex items-start gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-44" />
        </div>
        <Skeleton className="size-7 rounded" />
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-14 rounded-full" />
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>

      <div className="mt-3 flex items-center justify-between">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-3 w-20" />
      </div>
    </div>
  );
}

export function UserManagementCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
      {Array.from({ length: SKELETON_CARDS }).map((_, i) => (
        <UserCardSkeleton key={i} />
      ))}
    </div>
  );
}
