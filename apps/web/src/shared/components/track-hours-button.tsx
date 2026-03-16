import { Clock } from 'lucide-react';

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
  onClick?: () => void;
  disabled?: boolean;
  status?: ProjectStatus;
}

function TrackHoursButtonBase({
  onClick,
  disabled = false,
}: Omit<TrackHoursButtonProps, 'status'>) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#4E916B] px-4 shadow-[0px_1px_2px_rgba(16,24,40,0.05)] hover:bg-[#3d7557] disabled:cursor-not-allowed disabled:opacity-50 sm:w-45.5"
    >
      <Clock className="size-5 text-white" />
      <span className="font-exo2 text-[14px] leading-4.25 font-medium text-white">Track Hours</span>
    </button>
  );
}

export function TrackHoursButton({ onClick, disabled = false, status }: TrackHoursButtonProps) {
  if (status && TRACKING_UNAVAILABLE_STATUSES.includes(status)) {
    const tooltipMessage = TOOLTIP_MESSAGES[status];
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

  return <TrackHoursButtonBase onClick={onClick} disabled={disabled} />;
}
