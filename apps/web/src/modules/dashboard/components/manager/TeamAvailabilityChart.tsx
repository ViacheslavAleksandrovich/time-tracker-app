import { Card, CardContent, CardHeader, CardTitle } from '@ui/card';
import { Skeleton } from '@ui/skeleton';

interface AvailabilityChartProps {
  available: number;
  overloaded: number;
  totalEmployees: number;
  isLoading: boolean;
}

const RADIUS = 48;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function TeamAvailabilityChart({
  available,
  overloaded,
  totalEmployees,
  isLoading,
}: AvailabilityChartProps) {
  const availablePercent = totalEmployees > 0 ? (available / totalEmployees) * 100 : 0;
  const strokeDashoffset = CIRCUMFERENCE * (1 - availablePercent / 100);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="font-onest text-sm font-semibold">Team Availability</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 pb-5">
        {isLoading ? (
          <div className="bg-muted size-30 animate-pulse rounded-full" />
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
                stroke="#4B8A67"
                strokeWidth={10}
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 0.6s ease' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-exo2 text-xl leading-none font-bold">
                {Math.round(availablePercent)}%
              </span>
              <span className="text-muted-foreground text-xs">available</span>
            </div>
          </div>
        )}

        <div className="w-full space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-[#4B8A67]" />
              <span className="font-onest text-xs">Available</span>
            </div>
            {isLoading ? (
              <Skeleton className="h-3.5 w-8" />
            ) : (
              <span className="font-exo2 text-sm font-semibold">{available}</span>
            )}
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-[#D95B5B]" />
              <span className="font-onest text-xs">Overloaded</span>
            </div>
            {isLoading ? (
              <Skeleton className="h-3.5 w-8" />
            ) : (
              <span className="font-exo2 text-sm font-semibold">{overloaded}</span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
