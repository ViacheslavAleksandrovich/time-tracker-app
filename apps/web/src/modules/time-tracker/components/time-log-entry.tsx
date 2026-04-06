import { DeleteIcon, EditIcon } from '@/shared/assets/icons/action-icons';

import type { TimeLog } from '../types/time-logs.types';
import { formatHours } from '../utils/week.utils';

interface TimeLogEntryProps {
  log: TimeLog;
  onEdit: (log: TimeLog) => void;
  onDelete: (log: TimeLog) => void;
}

export function TimeLogEntry({ log, onEdit, onDelete }: TimeLogEntryProps) {
  const hours = Number(log.hours);

  return (
    <div className="flex items-center">
      <span className="font-onest text-foreground w-12 shrink-0 text-xs font-medium">
        {formatHours(hours)}
      </span>

      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className="font-exo2 text-foreground truncate text-sm font-semibold">
            {log.project.emoji ? `${log.project.emoji} ` : ''}
            {log.project.name}
          </p>
          <p className="font-onest text-muted-foreground truncate text-sm font-normal">
            {log.description}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={() => onEdit(log)}
            aria-label="Edit entry"
            className="text-muted-foreground hover:text-foreground hover:bg-muted active:bg-muted active:text-foreground rounded-md p-2 transition-colors"
          >
            <EditIcon />
          </button>
          <button
            onClick={() => onDelete(log)}
            aria-label="Delete entry"
            className="text-muted-foreground rounded-md p-2 transition-colors hover:bg-[#FEE2E2] hover:text-[#DC2626] active:bg-[#FECACA] active:text-[#DC2626]"
          >
            <DeleteIcon />
          </button>
        </div>
      </div>
    </div>
  );
}
