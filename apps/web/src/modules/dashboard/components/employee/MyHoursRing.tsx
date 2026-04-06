import { format } from 'date-fns';
import {
  eachDayOfInterval,
  eachWeekOfInterval,
  endOfMonth,
  endOfWeek,
  isWeekend,
  startOfMonth,
} from 'date-fns';

import { Card, CardContent, CardHeader, CardTitle } from '@ui/card';

interface MyHoursRingProps {
  totalHours: number;
  isLoading: boolean;
}

const now = new Date();
const MONTH_START = startOfMonth(now);
const MONTH_END = endOfMonth(now);

function computeMonthWorkingHours(): number {
  const weekStarts = eachWeekOfInterval(
    { start: MONTH_START, end: MONTH_END },
    { weekStartsOn: 1 }
  );
  return weekStarts.reduce((sum, weekStart) => {
    const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
    const clampedStart = weekStart < MONTH_START ? MONTH_START : weekStart;
    const clampedEnd = weekEnd > MONTH_END ? MONTH_END : weekEnd;
    const workingDays = eachDayOfInterval({ start: clampedStart, end: clampedEnd }).filter(
      d => !isWeekend(d)
    ).length;
    return sum + workingDays * 8;
  }, 0);
}

const TOTAL_MONTH_HOURS = computeMonthWorkingHours();
const MONTH_LABEL = format(now, 'MMMM yyyy');

const RADIUS = 48;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function MyHoursRing({ totalHours, isLoading }: MyHoursRingProps) {
  const percent = TOTAL_MONTH_HOURS > 0 ? Math.min((totalHours / TOTAL_MONTH_HOURS) * 100, 100) : 0;
  const isOver = totalHours > TOTAL_MONTH_HOURS;
  const strokeDashoffset = CIRCUMFERENCE * (1 - percent / 100);
  const color = isOver ? '#D95B5B' : '#4B8A67';

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="font-onest text-sm font-semibold">Hours Progress</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 pb-5">
        {isLoading ? (
          <div className="bg-muted size-[120px] animate-pulse rounded-full" />
        ) : (
          <div className="relative">
            <svg width={120} height={120} viewBox="0 0 120 120" className="-rotate-90">
              <circle
                cx={60}
                cy={60}
                r={RADIUS}
                fill="none"
                stroke="var(--muted)"
                strokeWidth={10}
              />
              <circle
                cx={60}
                cy={60}
                r={RADIUS}
                fill="none"
                stroke={color}
                strokeWidth={10}
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 0.6s ease' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-exo2 text-xl leading-none font-bold">
                {totalHours.toFixed(0)}
              </span>
              <span className="text-muted-foreground text-xs">/ {TOTAL_MONTH_HOURS} h</span>
            </div>
          </div>
        )}
        <div className="text-center">
          <p className="font-onest text-sm font-medium">{Math.round(percent)}% employed</p>
          <p className="text-muted-foreground font-onest text-xs">{MONTH_LABEL}</p>
        </div>
      </CardContent>
    </Card>
  );
}
