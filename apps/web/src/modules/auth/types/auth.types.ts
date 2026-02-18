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
  user?: {
    id: string;
    email: string;
    name: string;
    provider?: OAuthProvider;
  };
}

export interface GoogleUserInfo {
  email: string;
  name: string;
  picture: string;
}
