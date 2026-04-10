import { format } from 'date-fns';
import { Briefcase, CalendarDays, Clock, FolderKanban } from 'lucide-react';

import { DashboardStatCard } from '@/shared/components/dashboard-stat-card';

interface MyStatsRowProps {
  totalHours: number;
  loggedDays: number;
  activeProjects: number;
  topProject: string | null;
  isLoading: boolean;
}

const CURRENT_MONTH = format(new Date(), 'MMMM yyyy');

export function MyStatsRow({
  totalHours,
  loggedDays,
  activeProjects,
  topProject,
  isLoading,
}: MyStatsRowProps) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <DashboardStatCard
        icon={Clock}
        label="Hours this month"
        value={`${totalHours.toFixed(1)} h`}
        sub={CURRENT_MONTH}
        iconClassName="bg-emerald-500/10 text-emerald-600"
        isLoading={isLoading}
      />
      <DashboardStatCard
        icon={CalendarDays}
        label="Days logged"
        value={loggedDays}
        sub="unique days with logs"
        iconClassName="bg-blue-500/10 text-blue-600"
        isLoading={isLoading}
      />
      <DashboardStatCard
        icon={FolderKanban}
        label="Active projects"
        value={activeProjects}
        sub="this month"
        iconClassName="bg-violet-500/10 text-violet-600"
        isLoading={isLoading}
      />
      <DashboardStatCard
        icon={Briefcase}
        label="Top project"
        value={topProject ?? '—'}
        sub={topProject ? 'most hours' : 'no logs yet'}
        iconClassName="bg-orange-500/10 text-orange-600"
        isLoading={isLoading}
      />
    </div>
  );
}
