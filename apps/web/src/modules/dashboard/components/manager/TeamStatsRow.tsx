import { format } from 'date-fns';
import { Clock, TrendingUp, Users, Zap } from 'lucide-react';

import { DashboardStatCard } from '@/shared/components/dashboard-stat-card';

interface TeamStatsRowProps {
  totalEmployees: number;
  available: number;
  overloaded: number;
  totalHoursLogged: number;
  isLoading: boolean;
}

const CURRENT_MONTH = format(new Date(), 'MMMM yyyy');

export function TeamStatsRow({
  totalEmployees,
  available,
  overloaded,
  totalHoursLogged,
  isLoading,
}: TeamStatsRowProps) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <DashboardStatCard
        icon={Users}
        label="Total employees"
        value={totalEmployees}
        sub="with activity this month"
        iconClassName="bg-blue-500/10 text-blue-600"
        isLoading={isLoading}
      />
      <DashboardStatCard
        icon={Zap}
        label="Available"
        value={available}
        sub="employed time < 100%"
        iconClassName="bg-emerald-500/10 text-emerald-600"
        isLoading={isLoading}
      />
      <DashboardStatCard
        icon={TrendingUp}
        label="Overloaded"
        value={overloaded}
        sub="employed time ≥ 100%"
        iconClassName="bg-red-500/10 text-red-600"
        isLoading={isLoading}
      />
      <DashboardStatCard
        icon={Clock}
        label="Hours logged"
        value={`${totalHoursLogged.toFixed(0)} h`}
        sub={CURRENT_MONTH}
        iconClassName="bg-violet-500/10 text-violet-600"
        isLoading={isLoading}
      />
    </div>
  );
}
