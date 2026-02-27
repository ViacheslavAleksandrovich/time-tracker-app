import { AlertTriangle } from 'lucide-react';

import { Button } from '@ui/button';

import { cn } from '@lib/utils';

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

const DEFAULT_RETRY_LABEL = 'Retry';

export function ErrorState({
  message,
  onRetry,
  retryLabel = DEFAULT_RETRY_LABEL,
  className,
}: ErrorStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-4 py-16', className)}>
      <AlertTriangle className="text-destructive size-12" />
      <p className="text-muted-foreground text-center">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
