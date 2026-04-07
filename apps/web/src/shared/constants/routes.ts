export const appRoutes = {
  root: '/',
  login: '/login',
  authCallback: '/auth/callback',
  dashboard: '/dashboard',
  timeTracker: '/time-tracker',
  projects: {
    root: '/projects',
    list: '/projects',
    details: (id: string) => `/projects/${id}`,
    detailsPattern: '/projects/:id',
  },
  manager: {
    root: '/manager',
    dashboard: '/manager/dashboard',
    timeTracking: '/manager/time-tracking',
    aiAssistant: '/manager/ai-assistant',
  },
  employee: {
    root: '/employee',
    dashboard: '/employee/dashboard',
  },
  admin: {
    root: '/admin',
    users: '/admin/users',
  },
} as const;
