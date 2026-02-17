import axios from 'axios';
import type { OAuthTokenPayload, OAuthCallbackResponse } from '../types/auth.types';

const API_URL = import.meta.env.VITE_PUBLIC_API_URL;

const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authApi = {
  async sendOAuthToken(payload: OAuthTokenPayload): Promise<OAuthCallbackResponse> {
    const { data } = await apiClient.post(`/auth/${payload.provider}/callback`, {
      token: payload.token,
      email: payload.email,
      name: payload.name,
      avatarUrl: payload.avatarUrl,
    });
    return data;
  },

  async sendOAuthCode(provider: string, code: string): Promise<OAuthCallbackResponse> {
    const { data } = await apiClient.post(`/auth/${provider}/exchange`, { code });
    return data;
  },

  async getCurrentUser(): Promise<OAuthCallbackResponse> {
    const { data } = await apiClient.get('/auth/me');
    return data;
  },

  async logout(): Promise<{ success: boolean; message: string }> {
    const { data } = await apiClient.post('/auth/logout');
    return data;
  },
};
