import { createContext, useState, useCallback, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { OAuthProvider } from '../types/auth.types';
import { authApi } from '../api/auth.api';

interface User {
  id: string;
  email: string;
  name: string;
  provider?: OAuthProvider;
}

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User) => void;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      try {
        const response = await authApi.getCurrentUser();
        console.log('[AuthContext] getCurrentUser response:', response);
        if (response.success && response.user) {
          console.log('[AuthContext] User from API:', response.user);
          setUser({
            id: response.user.id,
            email: response.user.email,
            name: response.user.name,
            provider: response.user.provider as OAuthProvider,
          });
        }
      } catch {
        console.warn('No active session');
      } finally {
        setIsLoading(false);
      }
    };

    verifySession();
  }, []);

  const login = useCallback((userData: User) => {
    setUser(userData);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
