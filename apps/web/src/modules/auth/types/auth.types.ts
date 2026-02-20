import type { User } from '@/shared/types/user';

export type OAuthProvider = 'google' | 'github';

export interface OAuthTokenPayload {
  provider: OAuthProvider;
  token: string;
  email?: string;
  name?: string;
  avatarUrl?: string;
}

export interface OAuthCallbackResponse {
  success: boolean;
  message: string;
  accessToken?: string;
  user?: User;
}

export interface GoogleUserInfo {
  email: string;
  name: string;
  picture: string;
}

export interface RefreshTokenResponse {
  success: boolean;
  message: string;
  accessToken?: string;
  user?: User;
}
