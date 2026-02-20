export const appRoutes = {
  root: '/',
  login: '/login',
  authCallback: '/auth/callback',
  dashboard: '/dashboard',
  manager: {
    root: '/manager',
    dashboard: '/manager/dashboard',
    timeTracking: '/manager/time-tracking',
  },
  employee: {
    root: '/employee',
    dashboard: '/employee/dashboard',
  },
} as const;
