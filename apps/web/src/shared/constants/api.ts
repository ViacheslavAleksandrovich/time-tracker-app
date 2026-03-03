const API_BASE_URL = import.meta.env.VITE_PUBLIC_API_URL;

export const apiEndpoints = {
  auth: {
    oauthCallback: (provider: string) => `/auth/${provider}/callback`,
    githubCallback: `${API_BASE_URL}/auth/github/callback`,
    me: `/auth/me`,
    refresh: `/auth/refresh`,
    logout: `/auth/logout`,
    exchange: (provider: string) => `/auth/${provider}/exchange`,
  },
  projects: {
    my: `/projects/my`,
    details: (id: string) => `/projects/${id}`,
  },
  ai: {
    chat: `/ai/chat`,
  },
} as const;
