import {
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  getDay,
  isWeekend,
  startOfMonth,
  startOfWeek,
  subWeeks,
} from 'date-fns';

export const WEEK_START_DAY = { weekStartsOn: 1 as const };

export function getWeekStart(date: Date): Date {
  return startOfWeek(date, WEEK_START_DAY);
}

export function getWeekEnd(date: Date): Date {
  return endOfWeek(date, WEEK_START_DAY);
}

export function getWeekDays(weekStart: Date): Date[] {
  return eachDayOfInterval({ start: weekStart, end: getWeekEnd(weekStart) });
}

export function navigateWeek(weekStart: Date, direction: 'prev' | 'next'): Date {
  return direction === 'next' ? addWeeks(weekStart, 1) : subWeeks(weekStart, 1);
}

export function formatWeekHeader(weekStart: Date): string {
  const weekEnd = getWeekEnd(weekStart);
  const startDay = format(weekStart, 'd');
  const endDay = format(weekEnd, 'd');
  const year = format(weekStart, 'yyyy');
  const startMonth = format(weekStart, 'MMMM');
  const endMonth = format(weekEnd, 'MMMM');

  if (startMonth === endMonth) {
    return `${startMonth} ${startDay}–${endDay}, ${year}`;
  }

  return `${startMonth} ${startDay} – ${endMonth} ${endDay}, ${year}`;
}

export function formatDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function parseDateKey(isoDateString: string): string {
  return isoDateString.slice(0, 10);
}

export function formatHours(hours: number): string {
  return hours.toFixed(1);
}

export function isDayWeekend(date: Date): boolean {
  return isWeekend(date);
}

export function getCalendarDays(monthDate: Date): (Date | null)[] {
  const firstDay = startOfMonth(monthDate);
  const dayOfWeek = getDay(firstDay);
  const offset = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const totalDays = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();

  const cells: (Date | null)[] = [];
  for (let i = 0; i < offset; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= totalDays; d++) {
    cells.push(new Date(monthDate.getFullYear(), monthDate.getMonth(), d));
  }
  return cells;
}

export function navigateMonth(date: Date, direction: 'prev' | 'next'): Date {
  return addMonths(date, direction === 'next' ? 1 : -1);
}

export type DotColor = 'none' | 'yellow' | 'green' | 'red';

export function getDotColor(hours: number): DotColor {
  if (hours === 0) return 'none';
  if (hours < 8) return 'yellow';
  if (hours <= 9) return 'green';
  return 'red';
}

export function getMonthRange(monthDate: Date): { from: string; to: string } {
  return {
    from: formatDateKey(startOfMonth(monthDate)),
    to: formatDateKey(endOfMonth(monthDate)),
  };
}
