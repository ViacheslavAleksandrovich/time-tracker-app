import type { AuthState } from './auth.store.types';

export const selectUser = (state: AuthState) => state.user;
export const selectIsAuthenticated = (state: AuthState) => state.isAuthenticated;
export const selectLogin = (state: AuthState) => state.login;
export const selectLogout = (state: AuthState) => state.logout;
export const selectSetUser = (state: AuthState) => state.setUser;
