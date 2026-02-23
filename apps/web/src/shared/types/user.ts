import type { OAuthProvider } from '@/modules/auth';

export const UserRole = {
  EMPLOYEE: 'EMPLOYEE',
  MANAGER: 'MANAGER',
  HR: 'HR',
  ACCOUNTANT: 'ACCOUNTANT',
  ADMIN: 'ADMIN',
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export interface User {
  id: string;
  email: string;
  name: string;
  provider?: OAuthProvider;
  avatarUrl?: string | null;
  isActive: boolean;
  role: UserRole;
}
