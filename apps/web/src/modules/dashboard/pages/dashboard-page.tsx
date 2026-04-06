import { format } from 'date-fns';

import { useAuth } from '@/modules/auth/hooks/useAuth';
import { MyHoursRing } from '@/modules/dashboard/components/employee/MyHoursRing';
import { MyProjectsCard } from '@/modules/dashboard/components/employee/MyProjectsCard';
import { MyRecentLogs } from '@/modules/dashboard/components/employee/MyRecentLogs';
import { MyStatsRow } from '@/modules/dashboard/components/employee/MyStatsRow';
import { useMyMonthSummary } from '@/modules/dashboard/hooks/useMyMonthSummary';
import { useMyProjects } from '@/modules/projects/hooks/useMyProjects';

const GREETING_MONTH = format(new Date(), 'MMMM');

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardPage() {
  const { user } = useAuth();
  const { summary, isLoading: isSummaryLoading } = useMyMonthSummary();
  const { data: projects = [], isLoading: isProjectsLoading } = useMyProjects();

  if (!user) return null;

  const firstName = user.name?.split(' ').at(-1) ?? user.name ?? 'there';

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      <div>
        <h1 className="font-exo2 text-xl font-semibold md:text-2xl">
          {getGreeting()}, {firstName} 👋
        </h1>
        <p className="text-muted-foreground font-onest mt-0.5 text-sm">
          Here's your overview for {GREETING_MONTH}
        </p>
      </div>

      <MyStatsRow
        totalHours={summary.totalHours}
        loggedDays={summary.loggedDays}
        activeProjects={summary.activeProjects}
        topProject={summary.topProject}
        isLoading={isSummaryLoading}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MyProjectsCard projects={projects} isLoading={isProjectsLoading} />
        </div>
        <div>
          <MyHoursRing totalHours={summary.totalHours} isLoading={isSummaryLoading} />
        </div>
      </div>

      <MyRecentLogs logs={summary.recentLogs} isLoading={isSummaryLoading} />
    </div>
  );
}
