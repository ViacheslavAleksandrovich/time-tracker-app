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
  timeLogs: {
    my: `/time-logs/my`,
    create: `/time-logs`,
    bulk: `/time-logs/bulk`,
    update: (id: string) => `/time-logs/${id}`,
    remove: (id: string) => `/time-logs/${id}`,
    managerTeamReport: `/time-logs/manager/team-report`,
  },
  ai: {
    chat: `/ai/chat`,
  },
  admin: {
    users: `/admin/users`,
    userById: (id: string) => `/admin/users/${id}`,
    updateUser: (id: string) => `/admin/users/${id}`,
    forceLogout: (id: string) => `/admin/users/${id}/force-logout`,
  },
} as const;
