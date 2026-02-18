import { useState, useEffect } from 'react';
import { useAuthStore, selectSetUser } from '../stores';
import { authApi } from '../api/auth.api';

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
