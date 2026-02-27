import { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

import { toast } from 'sonner';

import { selectUser, useAuthStore } from '@/modules/auth/stores';
import { UserRole } from '@/shared/types/user';
import { getDashboardByRole } from '@/shared/utils/navigation';

const ACCESS_DENIED_MESSAGE = 'You do not have permission to access this page';

interface RoleLayoutProps {
  allowedRoles: UserRole[];
}

export const RoleLayout = ({ allowedRoles }: RoleLayoutProps) => {
  const user = useAuthStore(selectUser);

  const hasAccess = user && allowedRoles.includes(user.role);

  useEffect(() => {
    if (user && !hasAccess) {
      toast.error(ACCESS_DENIED_MESSAGE);
    }
  }, [user, hasAccess]);

  if (!user) {
    return null;
  }

  if (!hasAccess) {
    return <Navigate to={getDashboardByRole(user.role)} replace />;
  }

  return <Outlet />;
};
