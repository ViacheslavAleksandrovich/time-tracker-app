const API_BASE_URL = import.meta.env.VITE_PUBLIC_API_URL;

export const apiEndpoints = {
  auth: {
    oauthCallback: (provider: string) => `${API_BASE_URL}/auth/${provider}/callback`,
    githubCallback: `${API_BASE_URL}/auth/github/callback`,
    githubExchange: `${API_BASE_URL}/auth/github/exchange`,
    me: `${API_BASE_URL}/auth/me`,
    refresh: `${API_BASE_URL}/auth/refresh`,
    logout: `${API_BASE_URL}/auth/logout`,
    exchange: (provider: string) => `/auth/${provider}/exchange`,
  },
} as const;
