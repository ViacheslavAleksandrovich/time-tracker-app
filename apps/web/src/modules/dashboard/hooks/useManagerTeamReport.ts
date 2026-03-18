import { useQuery } from '@tanstack/react-query';

import type { TeamReportData, TeamReportParams } from '@/modules/dashboard/types/team-report.types';
import { privateApiClient } from '@/shared/api';
import { apiEndpoints } from '@/shared/constants';

const TEAM_REPORT_STALE_TIME = 1000 * 60 * 5;
const TEAM_REPORT_GC_TIME = 1000 * 60 * 30;

async function fetchTeamReport(params: TeamReportParams): Promise<TeamReportData> {
  const { data } = await privateApiClient.get<{ success: boolean; data: TeamReportData }>(
    apiEndpoints.timeLogs.managerTeamReport,
    { params }
  );
  return data.data;
}

export function useManagerTeamReport(params: TeamReportParams) {
  return useQuery({
    queryKey: ['manager', 'team-report', params],
    queryFn: () => fetchTeamReport(params),
    staleTime: TEAM_REPORT_STALE_TIME,
    gcTime: TEAM_REPORT_GC_TIME,
  });
}
