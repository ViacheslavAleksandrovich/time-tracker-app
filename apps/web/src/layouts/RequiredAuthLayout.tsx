import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { selectIsAuthenticated, useAuthStore } from '@/modules/auth/stores';
import { appRoutes } from '@/shared/constants/routes';
import { intendedUrl } from '@/shared/utils/intended-url';

const PUBLIC_PATHS = [appRoutes.login, appRoutes.authCallback];

export const RequiredAuthLayout = () => {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    const fullPath = location.pathname + location.search;
    if (!PUBLIC_PATHS.includes(location.pathname as (typeof PUBLIC_PATHS)[number])) {
      intendedUrl.save(fullPath);
    }
    return <Navigate to={appRoutes.login} replace state={{ from: location }} />;
  }

  return <Outlet />;
};
