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

      <div className="grid grid-cols-7">
        {WEEKDAY_LABELS.map(label => (
          <div key={label} className="text-muted-foreground pb-2 text-center text-xs font-medium">
            {label}
          </div>
        ))}

        {calendarDays.map((day, index) => {
          if (!day) {
            return <div key={`empty-${index}`} className="aspect-square" />;
          }

          const dateKey = formatDateKey(day);
          const hours = loggedHoursByDate[dateKey] ?? 0;
          const dotColor = getDotColor(hours);
          const isCurrentDay = isToday(day);
          const isInCurrentMonth = isSameMonth(day, viewMonth);

          return (
            <button
              key={dateKey}
              onClick={() => onDateClick(day)}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-sm transition-colors',
                isInCurrentMonth
                  ? 'hover:bg-accent cursor-pointer'
                  : 'text-muted-foreground/40 cursor-pointer',
                isCurrentDay &&
                  'cursor-pointer bg-emerald-600 font-semibold text-white hover:bg-emerald-700'
              )}
              aria-label={dateKey}
            >
              <span>{day.getDate()}</span>
              <span
                className={cn(
                  'size-1 rounded-full',
                  DOT_COLOR_CLASSES[dotColor],
                  isCurrentDay && dotColor !== 'none' && 'bg-white/80'
                )}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
