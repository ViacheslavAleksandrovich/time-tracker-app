import { useMutation } from '@tanstack/react-query';
import { authApi } from '@/modules/auth';
import {
  useAuthStore,
  selectUser,
  selectIsAuthenticated,
  selectLogin,
  selectLogout,
  selectSetUser,
} from '@/modules/auth/stores';
import type { User } from '@/shared/types/user';

export const useAuth = () => {
  const user = useAuthStore(selectUser);
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const loginStore = useAuthStore(selectLogin);
  const logoutStore = useAuthStore(selectLogout);
  const setUser = useAuthStore(selectSetUser);

  const login = (userData: User, accessToken: string) => {
    loginStore(userData, accessToken);
  };

  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      logoutStore();
    },
  });

  const logout = () => {
    logoutMutation.mutate();
  };

  return {
    user,
    isAuthenticated,
    login,
    logout,
    isLoggingOut: logoutMutation.isPending,
    setUser,
  };
};
