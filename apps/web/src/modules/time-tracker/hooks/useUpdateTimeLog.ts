import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { timeLogsApi } from '../api/time-logs.api';
import type { UpdateTimeLogPayload } from '../types/time-logs.types';
import { timeLogQueryKeys } from './query-keys';

interface UpdateTimeLogArgs {
  id: string;
  payload: UpdateTimeLogPayload;
}

export const useUpdateTimeLog = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: UpdateTimeLogArgs) => timeLogsApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: timeLogQueryKeys.my() });
      toast.success('Entry updated successfully');
    },
    onError: () => {
      toast.error('Failed to update entry');
    },
  });
};
