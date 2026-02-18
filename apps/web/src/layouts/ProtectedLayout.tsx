import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/modules/auth/stores/auth.store';
import { appRoutes } from '@/shared/constants/routes';

export const ProtectedLayout = () => {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);

  if (!isAuthenticated) {
    return <Navigate to={appRoutes.login} replace />;
  }

  return (
    <div>
      <Outlet />
    </div>
  );
};
