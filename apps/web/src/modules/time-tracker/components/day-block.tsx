import { format, isFuture, startOfDay } from 'date-fns';

import { TrackHoursButton } from '@/shared/components/track-hours-button';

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
  const isFutureDay = isFuture(startOfDay(date));

  return (
    <div className="flex flex-col rounded-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-xl border bg-[#F9FAFB] px-4 py-3 sm:gap-3 sm:px-6 sm:py-4">
        <div className="flex items-center gap-3 sm:gap-5">
          <span className="font-onest rounded-md bg-[rgba(111,111,111,0.1)] px-2 py-0.5 text-xs font-medium text-[#1F1F1F]">
            {formatHours(totalHours)}
          </span>
          <span className="font-exo2 text-sm font-semibold text-[#1F1F1F] sm:text-base">
            {format(date, 'EEEE')} | {format(date, 'd MMM')}
          </span>
        </div>
        <TrackHoursButton onClick={() => onAddLog(date)} disabled={isFutureDay} />
      </div>

      {/* Body */}
      <div className="flex flex-col gap-4 rounded-b-xl border-x border-b bg-white px-4 py-4 sm:px-8">
        {logs.length === 0 ? (
          <p className="text-muted-foreground text-sm">{emptyMessage}</p>
        ) : (
          logs.map((log, index) => (
            <div key={log.id}>
              <TimeLogEntry log={log} onEdit={onEditLog} onDelete={onDeleteLog} />
              {index < logs.length - 1 && <div className="mt-4 border-t border-[#E5E7EB]" />}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
