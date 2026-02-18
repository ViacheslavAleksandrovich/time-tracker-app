import { authApi } from '@/modules/auth/api/auth.api';
import { useAuthStore, selectSetUser } from '@/modules/auth/stores';
import { useState, useEffect } from 'react';

export function useAuthInit() {
  const [isLoading, setIsLoading] = useState(true);
  const setUser = useAuthStore(selectSetUser);

  useEffect(() => {
    const verifyAuth = async () => {
      try {
        const response = await authApi.getCurrentUser();
        if (response.user) {
          setUser(response.user);
        }
      } catch {
        console.warn('Token is invalid or expired');
      } finally {
        setIsLoading(false);
      }
    };

    verifyAuth();
  }, [setUser]);

  return { isLoading };
}
