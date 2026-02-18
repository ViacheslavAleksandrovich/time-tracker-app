import { authApi } from '@/modules/auth';
import {
  useAuthStore,
  selectUser,
  selectIsAuthenticated,
  selectLogin,
  selectLogout,
  selectSetUser,
} from '@/modules/auth/stores';

export const useAuth = () => {
  const user = useAuthStore(selectUser);
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const login = useAuthStore(selectLogin);
  const logoutStore = useAuthStore(selectLogout);
  const setUser = useAuthStore(selectSetUser);

  const logout = async () => {
    try {
      await authApi.logout();
      logoutStore();
    } catch (error) {
      console.error('Logout error:', error);
      logoutStore();
    }
  };

  return {
    user,
    isAuthenticated,
    login,
    logout,
    setUser,
  };
};
