import { cn } from '@lib/utils';

const OVERLOAD_THRESHOLD = 100;
const HIGH_THRESHOLD = 80;
const MEDIUM_THRESHOLD = 60;

function getBarColor(total: number): string {
  if (total > OVERLOAD_THRESHOLD) return 'bg-red-500';
  if (total >= HIGH_THRESHOLD) return 'bg-yellow-400';
  if (total >= MEDIUM_THRESHOLD) return 'bg-blue-400';
  return 'bg-green-500';
}

interface EmployedTimeBarProps {
  total: number;
  format: string;
}

export const EmployedTimeBar = ({ total, format }: EmployedTimeBarProps) => {
  const isOverloaded = total > OVERLOAD_THRESHOLD;
  const displayValue = Math.min(total, 100);
  const barColor = getBarColor(total);
  const formatLabel = format === 'FULL_TIME' || format === 'Full-time' ? 'Full-time' : 'Part-time';

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground font-medium">Employed Time</span>
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              'font-semibold',
              isOverloaded ? 'text-red-600 dark:text-red-400' : 'text-foreground'
            )}
          >
            {total}%
          </span>
          {isOverloaded && (
            <span className="rounded bg-red-100 px-1 py-0.5 text-[9px] font-bold text-red-600 dark:bg-red-900/30 dark:text-red-400">
              OVERLOADED
            </span>
          )}
          <span className="text-muted-foreground opacity-70">{formatLabel}</span>
        </div>
      </div>
      <div className="bg-muted relative h-2 w-full overflow-hidden rounded-full">
        <div
          className={cn('h-full rounded-full transition-all', barColor)}
          style={{ width: `${displayValue}%` }}
        />
      </div>
    </div>
  );
};
