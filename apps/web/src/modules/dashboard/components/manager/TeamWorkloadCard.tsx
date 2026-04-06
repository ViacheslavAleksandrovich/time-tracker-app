import { Link } from 'react-router-dom';

import { Card, CardContent, CardHeader, CardTitle } from '@ui/card';
import { Skeleton } from '@ui/skeleton';

import type { EmployeeRow } from '@/modules/dashboard/types/team-report.types';
import { appRoutes } from '@/shared/constants/routes';

interface TeamWorkloadCardProps {
  employees: EmployeeRow[];
  totalMonthWorkingHours: number;
  isLoading: boolean;
}

const MAX_VISIBLE = 6;

const BILLABLE_COLOR = '#4B8A67';
const NON_BILLABLE_COLOR = '#1F1F1F';
const UNTRACKED_COLOR = '#E5E5E5';

export function TeamWorkloadCard({
  employees,
  totalMonthWorkingHours,
  isLoading,
}: TeamWorkloadCardProps) {
  const sorted = [...employees].sort((a, b) => b.totalHours - a.totalHours).slice(0, MAX_VISIBLE);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="font-onest text-sm font-semibold">Team Workload</CardTitle>
          <Link
            to={appRoutes.manager.timeTracking}
            className="text-muted-foreground hover:text-foreground font-onest text-xs transition-colors"
          >
            Full report
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 pb-5">
        {isLoading ? (
          <>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex justify-between">
                  <Skeleton className="h-3.5 w-28" />
                  <Skeleton className="h-3.5 w-12" />
                </div>
                <Skeleton className="h-2 w-full rounded-full" />
              </div>
            ))}
          </>
        ) : sorted.length === 0 ? (
          <p className="text-muted-foreground font-onest py-8 text-center text-sm">
            No activity this month
          </p>
        ) : (
          sorted.map(emp => {
            const billablePercent =
              totalMonthWorkingHours > 0 ? (emp.billableHours / totalMonthWorkingHours) * 100 : 0;
            const nonBillablePercent =
              totalMonthWorkingHours > 0
                ? (emp.nonBillableHours / totalMonthWorkingHours) * 100
                : 0;
            const totalPercent = Math.min(
              totalMonthWorkingHours > 0
                ? Math.round((emp.totalHours / totalMonthWorkingHours) * 100)
                : 0,
              100
            );

            const displayName = emp.name ?? 'Unknown';

            return (
              <div key={emp.userId} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-onest min-w-0 truncate text-sm font-medium">{displayName}</p>
                  <span className="font-exo2 shrink-0 text-sm font-semibold">{totalPercent}%</span>
                </div>
                <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-[#E5E5E5]">
                  <div
                    className="h-full transition-all duration-500"
                    style={{ width: `${billablePercent}%`, backgroundColor: BILLABLE_COLOR }}
                  />
                  <div
                    className="h-full transition-all duration-500"
                    style={{ width: `${nonBillablePercent}%`, backgroundColor: NON_BILLABLE_COLOR }}
                  />
                </div>
              </div>
            );
          })
        )}

        {!isLoading && sorted.length > 0 && (
          <div className="flex items-center gap-4 pt-1">
            <div className="flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ backgroundColor: BILLABLE_COLOR }} />
              <span className="text-muted-foreground font-onest text-xs">Billable</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: NON_BILLABLE_COLOR }}
              />
              <span className="text-muted-foreground font-onest text-xs">Non-billable</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ backgroundColor: UNTRACKED_COLOR }} />
              <span className="text-muted-foreground font-onest text-xs">Untracked</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
