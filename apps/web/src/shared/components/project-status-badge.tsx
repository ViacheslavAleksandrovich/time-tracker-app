import { Badge } from '@ui/badge';

import { cn } from '@lib/utils';

import { ProjectStatus } from '@/shared/types/project';

const STATUS_CONFIG: Record<
  ProjectStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  [ProjectStatus.IN_PROGRESS]: {
    label: 'In Progress',
    dotClass: 'bg-emerald-500',
    badgeClass: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  },
  [ProjectStatus.COMPLETED]: {
    label: 'Completed',
    dotClass: 'bg-blue-500',
    badgeClass: 'bg-blue-500/10 text-blue-700 dark:text-blue-400',
  },
  [ProjectStatus.NOT_STARTED]: {
    label: 'Not Started',
    dotClass: 'bg-gray-400',
    badgeClass: 'bg-gray-400/10 text-gray-600 dark:text-gray-400',
  },
  [ProjectStatus.PAUSED]: {
    label: 'Paused',
    dotClass: 'bg-orange-500',
    badgeClass: 'bg-orange-500/10 text-orange-700 dark:text-orange-400',
  },
  [ProjectStatus.CANCELLED]: {
    label: 'Cancelled',
    dotClass: 'bg-red-500',
    badgeClass: 'bg-red-500/10 text-red-700 dark:text-red-400',
  },
};

interface ProjectStatusBadgeProps {
  status: ProjectStatus;
  className?: string;
}

export function ProjectStatusBadge({ status, className }: ProjectStatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <Badge
      variant="outline"
      className={cn(
        'font-onest gap-1.5 border-none text-xs leading-[150%] font-medium',
        config.badgeClass,
        className
      )}
    >
      <span className={cn('size-2 rounded-full', config.dotClass)} />
      {config.label}
    </Badge>
  );
}
