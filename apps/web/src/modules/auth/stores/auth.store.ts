import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import { AUTH_ACTIONS, type AuthState } from '@/modules/auth';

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
