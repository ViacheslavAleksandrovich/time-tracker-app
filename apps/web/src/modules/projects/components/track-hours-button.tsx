import { Tooltip, TooltipContent, TooltipTrigger } from '@ui/tooltip';

import { TrackHoursButton as TrackHoursButtonBase } from '@/shared/components/track-hours-button';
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
