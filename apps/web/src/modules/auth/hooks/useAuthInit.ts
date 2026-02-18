import { useState, useEffect } from 'react';
import { useAuthStore } from '../stores/auth.store';
import { authApi } from '../api/auth.api';

export function useAuthInit() {
  const [isLoading, setIsLoading] = useState(true);
  const setUser = useAuthStore(state => state.setUser);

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
