import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

import { AUTH_ACTIONS, type AuthState } from '@/modules/auth';

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      set => ({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isSessionReady: false,

        login: (user, accessToken) =>
          set(
            {
              user,
              accessToken,
              isAuthenticated: true,
            },
            false,
            AUTH_ACTIONS.LOGIN
          ),

        logout: () =>
          set(
            {
              user: null,
              accessToken: null,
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

        setAccessToken: accessToken =>
          set(
            {
              accessToken,
            },
            false,
            AUTH_ACTIONS.SET_ACCESS_TOKEN
          ),

        setSessionReady: () =>
          set(
            {
              isSessionReady: true,
            },
            false,
            AUTH_ACTIONS.SET_SESSION_READY
          ),
      }),
      {
        name: 'auth-storage',
        partialize: state => ({
          user: state.user,
          isAuthenticated: state.isAuthenticated,
        }),
      }
    ),
    {
      name: 'AuthStore',
    }
  )
);
