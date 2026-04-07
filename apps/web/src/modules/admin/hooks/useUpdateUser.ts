import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { adminApi } from '../api/admin.api';
import type { UpdateUserDto } from '../types/admin.types';
import { ADMIN_USERS_QUERY_KEY } from './useAdminUsers';

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateUserDto }) => adminApi.updateUser(id, dto),
    onSuccess: () => {
      toast.success('User updated successfully');
      void queryClient.invalidateQueries({ queryKey: [ADMIN_USERS_QUERY_KEY] });
    },
    onError: () => {
      toast.error('Failed to update user');
    },
  });
}
