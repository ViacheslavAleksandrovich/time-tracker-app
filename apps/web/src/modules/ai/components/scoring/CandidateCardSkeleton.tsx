import { Skeleton } from '@ui/skeleton';

const SKELETON_CARDS_COUNT = 3;

const SingleCardSkeleton = () => (
  <div className="bg-card space-y-3 rounded-xl border p-4">
    <div className="flex items-center gap-3">
      <Skeleton className="h-5 w-5 shrink-0 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3.5 w-36" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-1.5 w-24 rounded-full" />
          <Skeleton className="h-3 w-12" />
        </div>
      </div>
      <div className="flex gap-1.5">
        <Skeleton className="h-3 w-8" />
        <Skeleton className="h-3 w-8" />
        <Skeleton className="h-3 w-8" />
      </div>
    </div>
  </div>
);

export const CandidateCardSkeleton = () => (
  <div className="space-y-2">
    <div className="mb-1 flex items-center gap-2">
      <Skeleton className="h-3.5 w-40" />
    </div>
    {Array.from({ length: SKELETON_CARDS_COUNT }).map((_, i) => (
      <SingleCardSkeleton key={i} />
    ))}
  </div>
);
