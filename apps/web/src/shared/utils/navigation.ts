import { appRoutes } from '@/shared/constants/routes';
import { UserRole } from '@/shared/types/user';

const ROLE_DASHBOARD_MAP: Record<UserRole, string> = {
  [UserRole.EMPLOYEE]: appRoutes.dashboard,
  [UserRole.MANAGER]: appRoutes.manager.dashboard,
  [UserRole.HR]: appRoutes.dashboard,
  [UserRole.ACCOUNTANT]: appRoutes.dashboard,
  [UserRole.ADMIN]: appRoutes.admin.users,
};

const ROLE_ROUTE_PREFIX_MAP: Record<UserRole, string[]> = {
  [UserRole.EMPLOYEE]: [appRoutes.employee.root],
  [UserRole.MANAGER]: [appRoutes.manager.root],
  [UserRole.HR]: [],
  [UserRole.ACCOUNTANT]: [],
  [UserRole.ADMIN]: [appRoutes.manager.root, appRoutes.admin.root],
};

export function getDashboardByRole(role: UserRole): string {
  return ROLE_DASHBOARD_MAP[role] ?? appRoutes.dashboard;
}

export function isRouteAllowedForRole(pathname: string, role: UserRole): boolean {
  const restrictedPrefixes = Object.entries(ROLE_ROUTE_PREFIX_MAP);

  for (const [prefixRole, prefixes] of restrictedPrefixes) {
    for (const prefix of prefixes) {
      if (pathname.startsWith(prefix) && prefixRole !== role) {
        return false;
      }
    }
  }

  return true;
}
