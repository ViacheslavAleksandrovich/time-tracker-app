import { format } from 'date-fns';
import { Clock } from 'lucide-react';

import { Button } from '@ui/button';

import type { TimeLog } from '../types/time-logs.types';
import { formatHours, isDayWeekend } from '../utils/week.utils';
import { TimeLogEntry } from './time-log-entry';

const WEEKDAY_EMPTY_MESSAGE = 'Please log your working hours for today!';
const WEEKEND_EMPTY_MESSAGE =
  'If needed, add your working hours. Thank you for your time and contribution!';

interface DayBlockProps {
  date: Date;
  logs: TimeLog[];
  onAddLog: (date: Date) => void;
  onEditLog: (log: TimeLog) => void;
  onDeleteLog: (log: TimeLog) => void;
}

export function DayBlock({ date, logs, onAddLog, onEditLog, onDeleteLog }: DayBlockProps) {
  const totalHours = logs.reduce((sum, log) => sum + Number(log.hours), 0);
  const isWeekend = isDayWeekend(date);
  const emptyMessage = isWeekend ? WEEKEND_EMPTY_MESSAGE : WEEKDAY_EMPTY_MESSAGE;

  return (
    <div className="bg-card rounded-xl border p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold">{formatHours(totalHours)}</span>
          <span className="text-muted-foreground text-sm">|</span>
          <span className="text-sm font-semibold capitalize">{format(date, 'EEEE')}</span>
          <span className="text-muted-foreground text-sm">|</span>
          <span className="text-muted-foreground text-sm">{format(date, 'd MMM')}</span>
        </div>
        <Button
          size="sm"
          className="gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
          onClick={() => onAddLog(date)}
        >
          <Clock className="size-3.5" />
          Track Hours
        </Button>
      </div>

      <div className="space-y-2">
        {logs.length === 0 ? (
          <p className="text-muted-foreground text-xs">{emptyMessage}</p>
        ) : (
          logs.map(log => (
            <TimeLogEntry key={log.id} log={log} onEdit={onEditLog} onDelete={onDeleteLog} />
          ))
        )}
      </div>
    </div>
  );
}
