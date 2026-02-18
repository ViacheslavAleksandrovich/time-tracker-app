import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore, selectIsAuthenticated } from '@/modules/auth/stores';
import { appRoutes } from '@/shared/constants/routes';

export const ProtectedLayout = () => {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);

  if (!isAuthenticated) {
    return <Navigate to={appRoutes.login} replace />;
  }

  return (
    <div>
      <Outlet />
    </div>
  );
};
