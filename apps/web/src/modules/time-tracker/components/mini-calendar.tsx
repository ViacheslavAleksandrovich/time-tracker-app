import { format, isSameMonth, isToday } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { cn } from '@lib/utils';

import {
  type DotColor,
  formatDateKey,
  getCalendarDays,
  getDotColor,
  getWeekStart,
  navigateMonth,
} from '../utils/week.utils';

const WEEKDAY_LABELS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

const DOT_COLOR_CLASSES: Record<DotColor, string> = {
  none: 'hidden',
  yellow: 'bg-yellow-400',
  green: 'bg-green-500',
  red: 'bg-red-500',
};

interface MiniCalendarProps {
  viewMonth: Date;
  selectedWeekStart: Date;
  loggedHoursByDate: Record<string, number>;
  onDateClick: (date: Date) => void;
  onMonthChange: (date: Date) => void;
}

export function MiniCalendar({
  viewMonth,
  selectedWeekStart,
  loggedHoursByDate,
  onDateClick,
  onMonthChange,
}: MiniCalendarProps) {
  const calendarDays = getCalendarDays(viewMonth);
  const monthLabel = format(viewMonth, 'MMMM yyyy');

  return (
    <div className="bg-card w-full rounded-xl border p-4">
      <div className="mb-3 flex items-center justify-between">
        <button
          onClick={() => onMonthChange(navigateMonth(viewMonth, 'prev'))}
          className="text-muted-foreground hover:text-foreground rounded p-1 transition-colors"
          aria-label="Previous month"
        >
          <ChevronLeft className="size-4" />
        </button>
        <span className="text-sm font-semibold">{monthLabel}</span>
        <button
          onClick={() => onMonthChange(navigateMonth(viewMonth, 'next'))}
          className="text-muted-foreground hover:text-foreground rounded p-1 transition-colors"
          aria-label="Next month"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-0.5">
        {WEEKDAY_LABELS.map(label => (
          <div key={label} className="text-muted-foreground py-1 text-center text-xs font-medium">
            {label}
          </div>
        ))}

        {calendarDays.map((day, index) => {
          if (!day) {
            return <div key={`empty-${index}`} />;
          }

          const dateKey = formatDateKey(day);
          const hours = loggedHoursByDate[dateKey] ?? 0;
          const dotColor = getDotColor(hours);
          const isCurrentDay = isToday(day);
          const isInCurrentMonth = isSameMonth(day, viewMonth);
          const weekStart = getWeekStart(day);
          const isInSelectedWeek = formatDateKey(weekStart) === formatDateKey(selectedWeekStart);

          return (
            <button
              key={dateKey}
              onClick={() => onDateClick(day)}
              className={cn(
                'relative flex flex-col items-center justify-center rounded-lg py-1 text-xs transition-colors',
                isInCurrentMonth
                  ? 'hover:bg-accent cursor-pointer'
                  : 'text-muted-foreground/40 cursor-pointer',
                isCurrentDay && 'bg-primary text-primary-foreground hover:bg-primary/90 font-bold',
                isInSelectedWeek && !isCurrentDay && 'bg-accent font-medium'
              )}
              aria-label={dateKey}
            >
              <span>{day.getDate()}</span>
              <span
                className={cn(
                  'mt-0.5 size-1 rounded-full',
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
