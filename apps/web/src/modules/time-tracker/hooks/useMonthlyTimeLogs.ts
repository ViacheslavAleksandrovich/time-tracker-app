import { useQuery } from '@tanstack/react-query';

import { timeLogsApi } from '../api/time-logs.api';
import { timeLogQueryKeys } from './query-keys';

export const useMonthlyTimeLogs = (from: string, to: string) => {
  return useQuery({
    queryKey: timeLogQueryKeys.myMonth(from, to),
    queryFn: () => timeLogsApi.getMyLogs(from, to),
    enabled: Boolean(from && to),
  });
};
