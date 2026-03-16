import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { timeLogsApi } from '@/modules/time-tracker/api/time-logs.api';
import { timeLogQueryKeys } from '@/modules/time-tracker/hooks/query-keys';

export const useWeeklyTimeLogs = (from: string, to: string) => {
  return useQuery({
    queryKey: timeLogQueryKeys.myWeek(from, to),
    queryFn: () => timeLogsApi.getMyLogs(from, to),
    enabled: Boolean(from && to),
    placeholderData: keepPreviousData,
  });
};
