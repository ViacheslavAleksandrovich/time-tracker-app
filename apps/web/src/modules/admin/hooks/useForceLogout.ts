import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { adminApi } from '../api/admin.api';
import { ADMIN_USERS_QUERY_KEY } from './useAdminUsers';

export function useForceLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => adminApi.forceLogout(userId),
    onSuccess: () => {
      toast.success('User has been logged out');
      void queryClient.invalidateQueries({ queryKey: [ADMIN_USERS_QUERY_KEY] });
    },
    onError: () => {
      toast.error('Failed to force logout user');
    },
  });
}
