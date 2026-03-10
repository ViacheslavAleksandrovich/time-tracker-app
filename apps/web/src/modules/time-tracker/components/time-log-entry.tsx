import { Pencil, Trash2 } from 'lucide-react';

import { Button } from '@ui/button';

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
    <div className="bg-background flex items-start gap-3 rounded-lg border px-3 py-2">
      <div className="bg-primary/10 text-primary flex min-w-12 items-center justify-center rounded-md px-2 py-1 text-xs font-semibold">
        {formatHours(hours)}h
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">
          {log.project.emoji ? `${log.project.emoji} ` : ''}
          {log.project.name}
        </p>
        <p className="text-muted-foreground line-clamp-2 text-xs">{log.description}</p>
      </div>
      <div className="flex shrink-0 gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-foreground size-7"
          onClick={() => onEdit(log)}
          aria-label="Edit entry"
        >
          <Pencil className="size-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-destructive size-7"
          onClick={() => onDelete(log)}
          aria-label="Delete entry"
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
