import { Navigate } from 'react-router-dom';
import { Outlet } from 'react-router-dom';
import { useAuthStore, selectIsAuthenticated, selectUser } from '@/modules/auth/stores';
import { getDashboardByRole } from '@/shared/utils/navigation';

export const GuestLayout = () => {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const user = useAuthStore(selectUser);

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardByRole(user.role)} replace />;
  }

  return <Outlet />;
};
