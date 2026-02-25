import { FolderOpen } from 'lucide-react';
import { cn } from '@lib/utils';

interface EmptyStateProps {
  icon?: React.ReactNode;
  message: string;
  className?: string;
}

export function EmptyState({ icon, message, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-4 py-16', className)}>
      {icon ?? <FolderOpen className="size-12 text-muted-foreground" />}
      <p className="text-muted-foreground">{message}</p>
    </div>
  );
}
