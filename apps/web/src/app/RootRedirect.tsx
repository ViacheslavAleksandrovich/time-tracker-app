import { Navigate } from 'react-router-dom';
import { useAuthStore, selectIsAuthenticated, selectUser } from '@/modules/auth/stores';
import { getDashboardByRole } from '@/shared/utils/navigation';
import { appRoutes } from '@/shared/constants/routes';

export const RootRedirect = () => {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const user = useAuthStore(selectUser);

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardByRole(user.role)} replace />;
  }

  return <Navigate to={appRoutes.login} replace />;
};
