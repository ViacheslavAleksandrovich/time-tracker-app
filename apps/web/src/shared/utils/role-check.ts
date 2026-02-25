import type { User } from '@/shared/types/user';
import { UserRole } from '@/shared/types/user';

export function hasRole(user: User | null, roles: UserRole[]): boolean {
  if (!user) return false;
  return roles.includes(user.role);
}
