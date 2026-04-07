import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { adminApi } from '../api/admin.api';
import type { GetUsersParams } from '../types/admin.types';

export const ADMIN_USERS_QUERY_KEY = 'admin-users';

const ADMIN_USERS_STALE_TIME = 1000 * 60 * 2; // 2 min
const ADMIN_USERS_GC_TIME = 1000 * 60 * 10; // 10 min

export function useAdminUsers(params: GetUsersParams) {
  return useQuery({
    queryKey: [ADMIN_USERS_QUERY_KEY, params],
    queryFn: () => adminApi.getUsers(params),
    staleTime: ADMIN_USERS_STALE_TIME,
    gcTime: ADMIN_USERS_GC_TIME,
    placeholderData: keepPreviousData,
  });
}
