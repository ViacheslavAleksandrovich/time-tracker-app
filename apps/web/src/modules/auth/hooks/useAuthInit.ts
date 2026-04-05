import { useEffect } from 'react';

import { useQuery } from '@tanstack/react-query';

import { authApi } from '@/modules/auth/api/auth.api';
import {
  selectIsSessionReady,
  selectLogout,
  selectSetAccessToken,
  selectSetSessionReady,
  selectSetUser,
  useAuthStore,
} from '@/modules/auth/stores';

export const AUTH_QUERY_KEYS = {
  session: ['auth', 'session'] as const,
};

export function useAuthInit() {
  const setUser = useAuthStore(selectSetUser);
  const setAccessToken = useAuthStore(selectSetAccessToken);
  const logout = useAuthStore(selectLogout);
  const setSessionReady = useAuthStore(selectSetSessionReady);
  const isSessionReady = useAuthStore(selectIsSessionReady);

  const { data, isLoading, isError } = useQuery({
    queryKey: AUTH_QUERY_KEYS.session,
    queryFn: authApi.refreshToken,
    retry: false,
    staleTime: Infinity,
    throwOnError: false,
  });

  useEffect(() => {
    if (isLoading) return;

    if (data?.success && data.accessToken && data.user) {
      setAccessToken(data.accessToken);
      setUser(data.user);
    } else {
      logout();
    }

    setSessionReady();
  }, [data, isLoading, isError, setUser, setAccessToken, logout, setSessionReady]);

  return { isLoading: isLoading || !isSessionReady };
}
