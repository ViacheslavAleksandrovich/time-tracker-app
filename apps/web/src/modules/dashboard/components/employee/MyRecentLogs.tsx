import { format } from 'date-fns';
import { Clock } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@ui/card';
import { Skeleton } from '@ui/skeleton';

import { cn } from '@lib/utils';

import type { MyMonthSummary } from '@/modules/dashboard/hooks/useMyMonthSummary';

interface MyRecentLogsProps {
  logs: MyMonthSummary['recentLogs'];
  isLoading: boolean;
}

const PROJECT_COLORS: Record<number, string> = {
  0: 'bg-emerald-500',
  1: 'bg-blue-500',
  2: 'bg-violet-500',
  3: 'bg-orange-500',
  4: 'bg-pink-500',
};

const projectColorCache = new Map<string, string>();
let colorIndex = 0;

function getProjectColor(name: string): string {
  if (!projectColorCache.has(name)) {
    projectColorCache.set(name, PROJECT_COLORS[colorIndex % Object.keys(PROJECT_COLORS).length]);
    colorIndex += 1;
  }
  return projectColorCache.get(name)!;
}

export function MyRecentLogs({ logs, isLoading }: MyRecentLogsProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="font-onest text-sm font-semibold">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="divide-y">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3">
                <Skeleton className="size-2 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
                <Skeleton className="h-3.5 w-12" />
              </div>
            ))}
          </div>
        ) : logs.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10">
            <Clock className="text-muted-foreground size-8" />
            <p className="text-muted-foreground font-onest text-sm">No logs this month yet</p>
          </div>
        ) : (
          <ul className="divide-y">
            {logs.map(log => (
              <li key={log.id} className="flex items-center gap-3 px-5 py-3">
                <span
                  className={cn('size-2 shrink-0 rounded-full', getProjectColor(log.projectName))}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-onest truncate text-sm font-medium">{log.projectName}</p>
                  {log.description && (
                    <p className="text-muted-foreground truncate text-xs">{log.description}</p>
                  )}
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-exo2 text-sm font-semibold">{log.hours} h</p>
                  <p className="text-muted-foreground text-xs">
                    {format(new Date(log.date), 'MMM d')}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
