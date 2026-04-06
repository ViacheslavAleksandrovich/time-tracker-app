import { useMemo } from 'react';

import { endOfMonth, format, startOfMonth } from 'date-fns';

import { useMonthlyTimeLogs } from '@/modules/time-tracker/hooks/useMonthlyTimeLogs';

const now = new Date();
const MONTH_START = format(startOfMonth(now), 'yyyy-MM-dd');
const MONTH_END = format(endOfMonth(now), 'yyyy-MM-dd');

export interface MyMonthSummary {
  totalHours: number;
  loggedDays: number;
  topProject: string | null;
  topProjectHours: number;
  activeProjects: number;
  recentLogs: Array<{
    id: string;
    date: string;
    hours: number;
    projectName: string;
    description: string;
  }>;
}

export function useMyMonthSummary() {
  const query = useMonthlyTimeLogs(MONTH_START, MONTH_END);

  const summary = useMemo<MyMonthSummary>(() => {
    const logs = query.data ?? [];

    const totalHours = logs.reduce((sum, l) => sum + Number(l.hours), 0);
    const uniqueDays = new Set(logs.map(l => l.date)).size;

    const hoursPerProject = new Map<string, number>();
    for (const log of logs) {
      const name = log.project.name;
      hoursPerProject.set(name, (hoursPerProject.get(name) ?? 0) + Number(log.hours));
    }

    let topProject: string | null = null;
    let topProjectHours = 0;
    for (const [name, hours] of hoursPerProject) {
      if (hours > topProjectHours) {
        topProject = name;
        topProjectHours = hours;
      }
    }

    const activeProjects = hoursPerProject.size;

    const recentLogs = [...logs]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5)
      .map(l => ({
        id: l.id,
        date: l.date,
        hours: Number(l.hours),
        projectName: l.project.name,
        description: l.description,
      }));

    return {
      totalHours,
      loggedDays: uniqueDays,
      topProject,
      topProjectHours,
      activeProjects,
      recentLogs,
    };
  }, [query.data]);

  return { summary, isLoading: query.isLoading, isError: query.isError };
}
