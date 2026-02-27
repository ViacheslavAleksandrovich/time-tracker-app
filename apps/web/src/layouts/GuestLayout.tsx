import { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';

import { selectIsAuthenticated, selectUser, useAuthStore } from '@/modules/auth/stores';
import { getDashboardByRole } from '@/shared/utils/navigation';

export const GuestLayout = () => {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const user = useAuthStore(selectUser);
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getDashboardByRole(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  return <Outlet />;
};
