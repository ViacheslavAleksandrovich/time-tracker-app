import { cn } from '@lib/utils';

import type { AdminUserRole, AdminUserStatus } from '../types/admin.types';

const ROLE_CONFIG: Record<AdminUserRole, { label: string; className: string }> = {
  ADMIN: {
    label: 'Admin',
    className: 'bg-[#7C3AED]/10 text-[#7C3AED] border border-[#7C3AED]/20',
  },
  MANAGER: {
    label: 'Manager',
    className: 'bg-[#0284C7]/10 text-[#0284C7] border border-[#0284C7]/20',
  },
  HR: {
    label: 'HR',
    className: 'bg-[#D97706]/10 text-[#D97706] border border-[#D97706]/20',
  },
  ACCOUNTANT: {
    label: 'Accountant',
    className: 'bg-[#0D9488]/10 text-[#0D9488] border border-[#0D9488]/20',
  },
  EMPLOYEE: {
    label: 'Employee',
    className: 'bg-[#6B7280]/10 text-[#6B7280] border border-[#6B7280]/20',
  },
};

const STATUS_CONFIG: Record<AdminUserStatus, { label: string; className: string }> = {
  ACTIVE: {
    label: 'Active',
    className: 'bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/20',
  },
  INACTIVE: {
    label: 'Inactive',
    className: 'bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/20',
  },
};

interface UserRoleBadgeProps {
  role: AdminUserRole;
  className?: string;
}

export function UserRoleBadge({ role, className }: UserRoleBadgeProps) {
  const config = ROLE_CONFIG[role];
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}

interface UserStatusBadgeProps {
  status: AdminUserStatus;
  className?: string;
}

export function UserStatusBadge({ status, className }: UserStatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}
