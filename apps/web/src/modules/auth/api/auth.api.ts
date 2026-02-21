import type {
  GoogleUserInfo,
  OAuthCallbackResponse,
  OAuthTokenPayload,
  RefreshTokenResponse,
} from '@/modules/auth/types/auth.types';
import { privateApiClient, publicApiClient, googleApiClient } from '@/shared/api';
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
    const { data } = await publicApiClient.post(
      apiEndpoints.auth.oauthCallback(payload.provider),
      {
        token: payload.token,
        email: payload.email,
        name: payload.name,
        avatarUrl: payload.avatarUrl,
      },
      { withCredentials: true }
    );
    return data;
  },

  async sendOAuthCode(provider: string, code: string): Promise<OAuthCallbackResponse> {
    const { data } = await publicApiClient.post(
      apiEndpoints.auth.exchange(provider),
      { code },
      { withCredentials: true }
    );
    return data;
  },

  async getCurrentUser(): Promise<OAuthCallbackResponse> {
    const { data } = await privateApiClient.get(apiEndpoints.auth.me);
    return data;
  },

  async refreshToken(): Promise<RefreshTokenResponse> {
    const { data } = await publicApiClient.post<RefreshTokenResponse>(
      apiEndpoints.auth.refresh,
      null,
      { withCredentials: true }
    );
    return data;
  },

  async logout(): Promise<{ success: boolean; message: string }> {
    const { data } = await publicApiClient.post(apiEndpoints.auth.logout, null, {
      withCredentials: true,
    });
    return data;
  },
};
