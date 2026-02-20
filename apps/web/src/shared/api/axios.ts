import axios, { AxiosHeaders, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { apiEndpoints } from '@/shared/constants/api';

const API_URL = import.meta.env.VITE_PUBLIC_API_URL;

const NOT_AUTHORIZED_MESSAGE = 'NOT_AUTHORIZED';

export const privateApiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

export const publicApiClient = axios.create({
  baseURL: API_URL,
});

export const googleApiClient = axios.create({
  baseURL: 'https://www.googleapis.com',
});

const getAuthStore = () => import('@/modules/auth/stores/auth.store').then(m => m.useAuthStore);

privateApiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const store = await getAuthStore();
    const token = store.getState().accessToken;
    if (token) {
      config.headers = new AxiosHeaders(config.headers);
      config.headers.set('Authorization', `Bearer ${token}`);
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

privateApiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async error => {
    const prevRequest = error?.config;

    const isAuthError = error?.response?.data?.message === NOT_AUTHORIZED_MESSAGE;
    const isNotRetried = !prevRequest?.sent;

    if (isAuthError && isNotRetried) {
      prevRequest.sent = true;

      try {
        const { data } = await publicApiClient.get(apiEndpoints.auth.refresh, {
          withCredentials: true,
        });

        if (data.success && data.accessToken) {
          const store = await getAuthStore();
          store.getState().setAccessToken(data.accessToken);

          if (data.user) {
            store.getState().setUser(data.user);
          }

          prevRequest.headers = new AxiosHeaders(prevRequest.headers);
          prevRequest.headers.set('Authorization', `Bearer ${data.accessToken}`);
          return privateApiClient(prevRequest);
        }
      } catch {
        const store = await getAuthStore();
        store.getState().logout();

        window.location.href = '/login?session_expired=true';
      }
    }

    return Promise.reject(error);
  }
);
