import { format, isSameMonth, isToday } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { cn } from '@lib/utils';

import {
  type DotColor,
  formatDateKey,
  getCalendarDays,
  getDotColor,
  navigateMonth,
} from '../utils/week.utils';

const WEEKDAY_LABELS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

const DOT_COLOR_CLASSES: Record<DotColor, string> = {
  none: 'invisible',
  yellow: 'bg-yellow-400',
  green: 'bg-emerald-500',
  red: 'bg-red-500',
};

interface MiniCalendarProps {
  viewMonth: Date;
  selectedWeekStart?: Date;
  loggedHoursByDate: Record<string, number>;
  onDateClick: (date: Date) => void;
  onMonthChange: (date: Date) => void;
}

export function MiniCalendar({
  viewMonth,
  loggedHoursByDate,
  onDateClick,
  onMonthChange,
}: MiniCalendarProps) {
  const calendarDays = getCalendarDays(viewMonth);
  const monthLabel = format(viewMonth, 'MMMM yyyy');

  return (
    <div className="bg-card w-full rounded-xl border p-5">
      <div className="mb-5 flex items-center justify-between">
        <span className="text-base font-bold">{monthLabel}</span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onMonthChange(navigateMonth(viewMonth, 'prev'))}
            className="text-muted-foreground hover:text-foreground rounded border p-1.5 transition-colors"
            aria-label="Previous month"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            onClick={() => onMonthChange(navigateMonth(viewMonth, 'next'))}
            className="text-muted-foreground hover:text-foreground rounded border p-1.5 transition-colors"
            aria-label="Next month"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-y-0">
        {WEEKDAY_LABELS.map(label => (
          <div
            key={label}
            className="font-exo2 text-foreground flex size-10 items-center justify-center text-base font-semibold"
          >
            {label}
          </div>
        ))}

        {calendarDays.map((day, index) => {
          if (!day) {
            return <div key={`empty-${index}`} className="size-10" />;
          }

          const dateKey = formatDateKey(day);
          const hours = loggedHoursByDate[dateKey] ?? 0;
          const dotColor = getDotColor(hours);
          const isCurrentDay = isToday(day);
          const isInCurrentMonth = isSameMonth(day, viewMonth);
          const hasDot = dotColor !== 'none';

          if (isCurrentDay) {
            return (
              <button
                key={dateKey}
                onClick={() => onDateClick(day)}
                className="flex size-10 cursor-pointer flex-col items-center justify-center rounded-full bg-[#4E916B] transition-colors hover:bg-emerald-700"
                aria-label={dateKey}
              >
                <span className="font-onest text-base leading-6 font-normal text-white">
                  {day.getDate()}
                </span>
              </button>
            );
          }

          return (
            <button
              key={dateKey}
              onClick={() => onDateClick(day)}
              className={cn(
                'relative flex size-10 cursor-pointer items-center justify-center transition-colors',
                isInCurrentMonth ? 'hover:bg-accent rounded-full' : 'cursor-pointer'
              )}
              aria-label={dateKey}
            >
              <span
                className={cn(
                  'font-onest text-base leading-6 font-normal',
                  isInCurrentMonth ? 'text-foreground' : 'text-muted-foreground/40'
                )}
              >
                {day.getDate()}
              </span>
              {hasDot && (
                <span
                  className={cn(
                    'absolute bottom-1 size-1.5 rounded-full',
                    DOT_COLOR_CLASSES[dotColor]
                  )}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
