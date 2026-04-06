import { format } from 'date-fns';

import { useAuth } from '@/modules/auth/hooks/useAuth';
import { TeamAvailabilityChart } from '@/modules/dashboard/components/manager/TeamAvailabilityChart';
import { TeamStatsRow } from '@/modules/dashboard/components/manager/TeamStatsRow';
import { TeamWorkloadCard } from '@/modules/dashboard/components/manager/TeamWorkloadCard';
import { TopProjectsCard } from '@/modules/dashboard/components/manager/TopProjectsCard';
import { useManagerDashboardStats } from '@/modules/dashboard/hooks/useManagerDashboardStats';
import { useManagerTeamReport } from '@/modules/dashboard/hooks/useManagerTeamReport';

const now = new Date();
const CURRENT_YEAR = now.getFullYear();
const CURRENT_MONTH = now.getMonth() + 1;
const MONTH_LABEL = format(now, 'MMMM yyyy');

export function ManagerDashboardPage() {
  const { user } = useAuth();
  const { stats, isLoading } = useManagerDashboardStats();
  const { data } = useManagerTeamReport({ year: CURRENT_YEAR, month: CURRENT_MONTH });

  if (!user) return null;

  const firstName = user.name?.split(' ').at(-1) ?? user.name ?? 'there';

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      <div>
        <h1 className="font-exo2 text-xl font-semibold md:text-2xl">Team Overview 📊</h1>
        <p className="text-muted-foreground font-onest mt-0.5 text-sm">
          {MONTH_LABEL} · Hi, {firstName}
        </p>
      </div>

      <TeamStatsRow
        totalEmployees={stats.totalEmployees}
        available={stats.available}
        overloaded={stats.overloaded}
        totalHoursLogged={stats.totalHoursLogged}
        isLoading={isLoading}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TopProjectsCard projects={stats.topProjects} isLoading={isLoading} />
        </div>
        <div>
          <TeamAvailabilityChart
            available={stats.available}
            overloaded={stats.overloaded}
            totalEmployees={stats.totalEmployees}
            isLoading={isLoading}
          />
        </div>
      </div>

      <TeamWorkloadCard
        employees={data?.employees ?? []}
        totalMonthWorkingHours={stats.totalMonthWorkingHours}
        isLoading={isLoading}
      />
    </div>
  );
}
