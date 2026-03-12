import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { timeLogsApi } from '../api/time-logs.api';
import { timeLogQueryKeys } from './query-keys';

export const useDeleteTimeLog = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => timeLogsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: timeLogQueryKeys.my() });
      toast.success('Entry deleted successfully');
    },
    onError: () => {
      toast.error('Failed to delete entry');
    },
  });
};
