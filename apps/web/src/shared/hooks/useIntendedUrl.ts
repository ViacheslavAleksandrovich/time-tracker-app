import { useLocation } from 'react-router-dom';

import type { UserRole } from '@/shared/types/user';
import { getDashboardByRole } from '@/shared/utils/navigation';

interface LocationState {
  from?: {
    pathname: string;
  };
}

export function useIntendedUrl(role: UserRole | undefined): string {
  const location = useLocation();
  const state = location.state as LocationState | null;

  if (!role) {
    return '/';
  }

  return state?.from?.pathname ?? getDashboardByRole(role);
}
