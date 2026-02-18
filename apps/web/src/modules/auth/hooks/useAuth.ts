import { useAuthStore } from '../stores/auth.store';
import { authApi } from '../api/auth.api';

export const useAuth = () => {
  const { user, isAuthenticated, login, logout: logoutStore, setUser } = useAuthStore();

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
