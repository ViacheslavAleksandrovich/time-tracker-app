import type {
  GoogleUserInfo,
  OAuthCallbackResponse,
  OAuthTokenPayload,
} from '@/modules/auth/types/auth.types';
import { privateApiClient, googleApiClient } from '@/shared/api';
import { apiEndpoints } from '@/shared/constants/api';

export const authApi = {
  async getGoogleUserInfo(accessToken: string): Promise<GoogleUserInfo> {
    const { data } = await googleApiClient.get<GoogleUserInfo>('/oauth2/v3/userinfo', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return data;
  },

  async sendOAuthToken(payload: OAuthTokenPayload): Promise<OAuthCallbackResponse> {
    const { data } = await privateApiClient.post(
      apiEndpoints.auth.oauthCallback(payload.provider),
      {
        token: payload.token,
        email: payload.email,
        name: payload.name,
        avatarUrl: payload.avatarUrl,
      }
    );
    return data;
  },

  async sendOAuthCode(provider: string, code: string): Promise<OAuthCallbackResponse> {
    const { data } = await privateApiClient.post(apiEndpoints.auth.exchange(provider), { code });
    return data;
  },

  async getCurrentUser(): Promise<OAuthCallbackResponse> {
    const { data } = await privateApiClient.get(apiEndpoints.auth.me);
    return data;
  },

  async logout(): Promise<{ success: boolean; message: string }> {
    const { data } = await privateApiClient.post(apiEndpoints.auth.logout);
    return data;
  },
};
