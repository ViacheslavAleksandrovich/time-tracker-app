import { Clock } from 'lucide-react';

import { Button } from '@ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@ui/tooltip';

import { ProjectStatus } from '@/shared/types/project';

const TRACKING_UNAVAILABLE_STATUSES: ProjectStatus[] = [
  ProjectStatus.COMPLETED,
  ProjectStatus.PAUSED,
  ProjectStatus.NOT_STARTED,
  ProjectStatus.CANCELLED,
];

const TOOLTIP_MESSAGES: Partial<Record<ProjectStatus, string>> = {
  [ProjectStatus.COMPLETED]: 'Tracking is unavailable for projects with status Completed',
  [ProjectStatus.PAUSED]: 'Tracking is unavailable for projects with status Paused',
  [ProjectStatus.NOT_STARTED]: 'Tracking is unavailable for projects with status Not Started',
  [ProjectStatus.CANCELLED]: 'Tracking is unavailable for projects with status Cancelled',
};

interface TrackHoursButtonProps {
  status: ProjectStatus;
  disabled?: boolean;
}

function TrackHoursButtonBase({ disabled = false }: { disabled?: boolean }) {
  return (
    <Button
      disabled={disabled}
      className="shrink-0 cursor-pointer gap-2 bg-emerald-600 pt-2.5 pr-4 pb-2.5 pl-4 text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Clock className="size-4" />
      <span className="hidden sm:inline">Track Hours</span>
      <span className="sm:hidden">Track</span>
    </Button>
  );
}

export function TrackHoursButton({ status }: TrackHoursButtonProps) {
  const isDisabled = TRACKING_UNAVAILABLE_STATUSES.includes(status);
  const tooltipMessage = TOOLTIP_MESSAGES[status];

  if (isDisabled && tooltipMessage) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span tabIndex={0} className="shrink-0">
            <TrackHoursButtonBase disabled />
          </span>
        </TooltipTrigger>
        <TooltipContent>{tooltipMessage}</TooltipContent>
      </Tooltip>
    );
  }

  return <TrackHoursButtonBase />;
}
