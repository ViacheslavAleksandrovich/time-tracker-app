import { useMemo } from 'react';

import { useManagerTeamReport } from '@/modules/dashboard/hooks/useManagerTeamReport';

const now = new Date();
const CURRENT_YEAR = now.getFullYear();
const CURRENT_MONTH = now.getMonth() + 1;

export interface ManagerDashboardStats {
  totalEmployees: number;
  available: number;
  overloaded: number;
  totalHoursLogged: number;
  totalMonthWorkingHours: number;
  topProjects: Array<{ name: string; hours: number; memberCount: number }>;
  availabilityPercent: number;
}

export function useManagerDashboardStats() {
  const { data, isLoading, isError } = useManagerTeamReport({
    year: CURRENT_YEAR,
    month: CURRENT_MONTH,
  });

  const stats = useMemo<ManagerDashboardStats>(() => {
    const employees = data?.employees ?? [];
    const totalMonthWorkingHours = data?.totalMonthWorkingHours ?? 0;

    const totalEmployees = employees.length;

    let totalHoursLogged = 0;
    let overloaded = 0;

    const projectHoursMap = new Map<string, { hours: number; members: Set<string> }>();

    for (const emp of employees) {
      totalHoursLogged += emp.totalHours;

      const employedPercent =
        totalMonthWorkingHours > 0
          ? Math.round((emp.totalHours / totalMonthWorkingHours) * 100)
          : 0;

      if (employedPercent >= 100) overloaded += 1;

      for (const proj of emp.projects) {
        const existing = projectHoursMap.get(proj.projectName) ?? {
          hours: 0,
          members: new Set<string>(),
        };
        existing.hours += proj.perProjectTotal;
        existing.members.add(emp.userId);
        projectHoursMap.set(proj.projectName, existing);
      }
    }

    const available = totalEmployees - overloaded;
    const availabilityPercent =
      totalEmployees > 0 ? Math.round((available / totalEmployees) * 100) : 0;

    const topProjects = Array.from(projectHoursMap.entries())
      .map(([name, { hours, members }]) => ({ name, hours, memberCount: members.size }))
      .sort((a, b) => b.hours - a.hours)
      .slice(0, 5);

    return {
      totalEmployees,
      available,
      overloaded,
      totalHoursLogged,
      totalMonthWorkingHours,
      topProjects,
      availabilityPercent,
    };
  }, [data]);

  return { stats, isLoading, isError };
}
