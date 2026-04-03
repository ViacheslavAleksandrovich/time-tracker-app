import { UserX } from 'lucide-react';

interface ScoringEmptyStateProps {
  message?: string;
}

const DEFAULT_MESSAGE = 'No candidates found matching the criteria.';

export const ScoringEmptyState = ({ message = DEFAULT_MESSAGE }: ScoringEmptyStateProps) => (
  <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-8 text-center">
    <div className="bg-muted flex size-10 items-center justify-center rounded-full">
      <UserX size={18} className="text-muted-foreground" />
    </div>
    <div className="space-y-1">
      <p className="text-sm font-medium">No candidates found</p>
      <p className="text-muted-foreground text-xs leading-relaxed">{message}</p>
    </div>
  </div>
);
