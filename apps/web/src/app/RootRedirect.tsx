import { Navigate } from 'react-router-dom';

import { selectIsAuthenticated, selectUser, useAuthStore } from '@/modules/auth/stores';
import { appRoutes } from '@/shared/constants/routes';
import { getDashboardByRole } from '@/shared/utils/navigation';

export const RootRedirect = () => {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const user = useAuthStore(selectUser);

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardByRole(user.role)} replace />;
  }

  return <Navigate to={appRoutes.login} replace />;
};
