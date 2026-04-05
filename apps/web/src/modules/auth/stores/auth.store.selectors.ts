import type { AuthState } from '@/modules/auth';

export const selectUser = (state: AuthState) => state.user;
export const selectAccessToken = (state: AuthState) => state.accessToken;
export const selectIsAuthenticated = (state: AuthState) => state.isAuthenticated;
export const selectIsSessionReady = (state: AuthState) => state.isSessionReady;
export const selectLogin = (state: AuthState) => state.login;
export const selectLogout = (state: AuthState) => state.logout;
export const selectSetUser = (state: AuthState) => state.setUser;
export const selectSetAccessToken = (state: AuthState) => state.setAccessToken;
export const selectSetSessionReady = (state: AuthState) => state.setSessionReady;
