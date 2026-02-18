import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';

const AUTH_ACTIONS = {
  LOGIN: 'auth/login',
  LOGOUT: 'auth/logout',
  SET_USER: 'auth/setUser',
} as const;

interface User {
  id: string;
  email: string;
  name: string;
  provider?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      set => ({
        user: null,
        isAuthenticated: false,

        login: user =>
          set(
            {
              user,
              isAuthenticated: true,
            },
            false,
            AUTH_ACTIONS.LOGIN
          ),

        logout: () =>
          set(
            {
              user: null,
              isAuthenticated: false,
            },
            false,
            AUTH_ACTIONS.LOGOUT
          ),

        setUser: user =>
          set(
            {
              user,
              isAuthenticated: !!user,
            },
            false,
            AUTH_ACTIONS.SET_USER
          ),
      }),
      {
        name: 'auth-storage',
      }
    ),
    {
      name: 'AuthStore',
    }
  )
);
