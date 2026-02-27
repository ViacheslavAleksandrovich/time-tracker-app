import { useNavigate } from 'react-router-dom';

import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

import { authApi } from '@/modules/auth';
import {
  selectIsAuthenticated,
  selectLogin,
  selectLogout,
  selectSetUser,
  selectUser,
  useAuthStore,
} from '@/modules/auth/stores';
import { appRoutes } from '@/shared/constants/routes';
import type { User } from '@/shared/types/user';

export const useAuth = () => {
  const user = useAuthStore(selectUser);
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const loginStore = useAuthStore(selectLogin);
  const logoutStore = useAuthStore(selectLogout);
  const setUser = useAuthStore(selectSetUser);
  const navigate = useNavigate();

  const login = (userData: User, accessToken: string) => {
    loginStore(userData, accessToken);
  };

  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      logoutStore();
      toast.success('Successfully logged out');
      navigate(appRoutes.login, { replace: true });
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
