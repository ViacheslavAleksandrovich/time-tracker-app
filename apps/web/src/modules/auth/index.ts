export { LoginPage } from './pages/login-page';
export { OAuthCallbackPage } from './pages/oauth-callback-page';

export { useOAuth } from './hooks/useOAuth';
export { useAuth } from './hooks/useAuth';
export { useAuthInit } from './hooks/useAuthInit';
export { useOAuthSuccess } from './hooks/useOAuthSuccess';
export { useGitHubCodeExchange } from './hooks/useGitHubCodeExchange';

export {
  useAuthStore,
  AUTH_ACTIONS,
  selectUser,
  selectAccessToken,
  selectIsAuthenticated,
  selectLogin,
  selectLogout,
  selectSetUser,
  selectSetAccessToken,
} from './stores';
export type { AuthState } from './stores';

export type {
  OAuthProvider,
  OAuthTokenPayload,
  OAuthCallbackResponse,
  RefreshTokenResponse,
} from './types/auth.types';

export { authApi } from './api/auth.api';
