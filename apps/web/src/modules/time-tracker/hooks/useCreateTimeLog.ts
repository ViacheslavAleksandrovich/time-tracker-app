import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { timeLogsApi } from '../api/time-logs.api';
import type { CreateTimeLogPayload } from '../types/time-logs.types';
import { timeLogQueryKeys } from './query-keys';

export const useCreateTimeLog = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTimeLogPayload) => timeLogsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: timeLogQueryKeys.my() });
      toast.success('Entry saved successfully');
    },
    onError: () => {
      toast.error('Failed to save entry');
    },
  });
};
