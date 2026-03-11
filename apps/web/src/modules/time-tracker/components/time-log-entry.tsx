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
      <span className="font-onest w-12 shrink-0 text-xs font-medium text-[#1F1F1F]">
        {formatHours(hours)}
      </span>

      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className="font-exo2 truncate text-sm font-semibold text-[#1F1F1F]">
            {log.project.emoji ? `${log.project.emoji} ` : ''}
            {log.project.name}
          </p>
          <p className="font-onest truncate text-sm font-normal text-[#6F6F6F]">
            {log.description}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-4">
          <button
            onClick={() => onEdit(log)}
            aria-label="Edit entry"
            className="text-[#1F1F1F] transition-opacity hover:opacity-60"
          >
            <EditIcon />
          </button>
          <button
            onClick={() => onDelete(log)}
            aria-label="Delete entry"
            className="text-[#1F1F1F] transition-opacity hover:opacity-60"
          >
            <DeleteIcon />
          </button>
        </div>
      </div>
    </div>
  );
}
