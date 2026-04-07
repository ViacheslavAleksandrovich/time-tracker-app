import { useState } from 'react';

import { format } from 'date-fns';
import { ArrowDown, ArrowUp, ArrowUpDown, Eye, EyeOff, LogOut, Pencil, User } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@ui/avatar';
import { Button } from '@ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@ui/table';

import { cn } from '@lib/utils';

import { useForceLogout } from '../hooks/useForceLogout';
import type { AdminUser, AdminUserSortField, SortOrder } from '../types/admin.types';
import { UserRoleBadge, UserStatusBadge } from './UserBadges';

interface SortableHeadProps {
  field: AdminUserSortField;
  label: string;
  currentSortBy: AdminUserSortField;
  currentSortOrder: SortOrder;
  onToggle: (field: AdminUserSortField) => void;
  className?: string;
}

function SortableHead({
  field,
  label,
  currentSortBy,
  currentSortOrder,
  onToggle,
  className,
}: SortableHeadProps) {
  const isActive = currentSortBy === field;
  return (
    <TableHead className={cn('whitespace-nowrap', className)}>
      <button
        className="text-foreground flex cursor-pointer items-center gap-1 text-sm font-medium hover:opacity-70"
        onClick={() => onToggle(field)}
      >
        {label}
        {isActive ? (
          currentSortOrder === 'asc' ? (
            <ArrowUp className="size-3" />
          ) : (
            <ArrowDown className="size-3" />
          )
        ) : (
          <ArrowUpDown className="text-muted-foreground size-3" />
        )}
      </button>
    </TableHead>
  );
}

interface IdCellProps {
  id: string;
}

function IdCell({ id }: IdCellProps) {
  const [revealed, setRevealed] = useState(false);
  return (
    <div className="flex items-center gap-1">
      {revealed ? (
        <span className="font-mono text-xs break-all">{id}</span>
      ) : (
        <span className="text-muted-foreground font-mono text-xs">••••••</span>
      )}
      <button
        className="text-muted-foreground hover:text-foreground shrink-0 transition-colors"
        onClick={() => setRevealed(v => !v)}
        title={revealed ? 'Hide ID' : 'Show ID'}
      >
        {revealed ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
      </button>
    </div>
  );
}

interface UserManagementTableProps {
  users: AdminUser[];
  sortBy: AdminUserSortField;
  sortOrder: SortOrder;
  onToggleSort: (field: AdminUserSortField) => void;
  onRowDoubleClick: (user: AdminUser) => void;
}

export function UserManagementTable({
  users,
  sortBy,
  sortOrder,
  onToggleSort,
  onRowDoubleClick,
}: UserManagementTableProps) {
  const { mutate: forceLogout, isPending: isForceLoggingOut } = useForceLogout();

  const sortProps = { currentSortBy: sortBy, currentSortOrder: sortOrder, onToggle: onToggleSort };

  return (
    <div className="min-w-max">
      <Table className="min-w-max border-separate border-spacing-0">
        <TableHeader className="sticky top-0 z-20">
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead className="w-10 px-3">Avatar</TableHead>
            <TableHead className="w-8 px-3">ID</TableHead>
            <SortableHead field="realName" label="Name" {...sortProps} className="px-3" />
            <SortableHead field="email" label="Email" {...sortProps} className="px-3" />
            <TableHead className="px-3">Username</TableHead>
            <TableHead className="px-3">Discord</TableHead>
            <SortableHead field="role" label="Role" {...sortProps} className="px-3" />
            <SortableHead field="status" label="Status" {...sortProps} className="px-3" />
            <SortableHead field="workFormat" label="Format" {...sortProps} className="px-3" />
            <SortableHead field="isActive" label="Active" {...sortProps} className="px-3" />
            <TableHead className="px-3">Provider</TableHead>
            <TableHead className="px-3 text-center">Session</TableHead>
            <SortableHead field="createdAt" label="Created" {...sortProps} className="px-3" />
            <TableHead className="px-3 text-center">Edit</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map(user => (
            <TableRow
              key={user.id}
              className={cn(
                'cursor-pointer transition-colors',
                !user.isActive && 'bg-destructive/3 hover:bg-destructive/6'
              )}
              onDoubleClick={() => onRowDoubleClick(user)}
              title="Double-click to edit"
            >
              {/* Avatar */}
              <TableCell className="px-3 py-2">
                <Avatar size="sm">
                  <AvatarImage src={user.avatarUrl ?? undefined} alt={user.realName ?? 'User'} />
                  <AvatarFallback>
                    <User className="size-3" />
                  </AvatarFallback>
                </Avatar>
              </TableCell>

              {/* ID */}
              <TableCell className="px-3 py-2">
                <IdCell id={user.id} />
              </TableCell>

              {/* Name */}
              <TableCell className="px-3 py-2">
                <span className="font-medium whitespace-nowrap">
                  {user.realName ?? <span className="text-muted-foreground italic">—</span>}
                </span>
              </TableCell>

              {/* Email */}
              <TableCell className="px-3 py-2">
                <span className="text-sm whitespace-nowrap">
                  {user.email ?? <span className="text-muted-foreground italic">—</span>}
                </span>
              </TableCell>

              {/* Username */}
              <TableCell className="px-3 py-2 text-sm">
                {user.username ?? <span className="text-muted-foreground">—</span>}
              </TableCell>

              {/* Discord */}
              <TableCell className="px-3 py-2 text-sm">
                {user.discordId ?? <span className="text-muted-foreground">—</span>}
              </TableCell>

              {/* Role */}
              <TableCell className="px-3 py-2">
                <UserRoleBadge role={user.role} />
              </TableCell>

              {/* Status */}
              <TableCell className="px-3 py-2">
                <UserStatusBadge status={user.status} />
              </TableCell>

              {/* Work Format */}
              <TableCell className="px-3 py-2">
                <span className="text-muted-foreground text-xs whitespace-nowrap">
                  {user.workFormat === 'FULL_TIME' ? 'Full-time' : 'Part-time'}
                </span>
              </TableCell>

              {/* Is Active */}
              <TableCell className="px-3 py-2">
                <span
                  className={cn(
                    'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
                    user.isActive
                      ? 'border border-[#16A34A]/20 bg-[#16A34A]/10 text-[#16A34A]'
                      : 'border border-[#DC2626]/20 bg-[#DC2626]/10 text-[#DC2626]'
                  )}
                >
                  {user.isActive ? 'Yes' : 'No'}
                </span>
              </TableCell>

              {/* Auth Provider */}
              <TableCell className="px-3 py-2 text-sm">
                {user.authProvider ? (
                  <span className="text-muted-foreground capitalize">
                    {user.authProvider.toLowerCase()}
                  </span>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>

              {/* Session / Force Logout */}
              <TableCell className="px-3 py-2 text-center">
                {user.hasRefreshToken ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive h-7 w-7 p-0"
                    title="Force logout this user"
                    disabled={isForceLoggingOut}
                    onClick={e => {
                      e.stopPropagation();
                      forceLogout(user.id);
                    }}
                  >
                    <LogOut className="size-3.5" />
                  </Button>
                ) : (
                  <span className="text-muted-foreground text-xs">—</span>
                )}
              </TableCell>

              {/* Created At */}
              <TableCell className="px-3 py-2 text-sm whitespace-nowrap">
                <span className="text-muted-foreground">
                  {format(new Date(user.createdAt), 'MMM d, yyyy')}
                </span>
              </TableCell>

              {/* Edit */}
              <TableCell className="px-3 py-2 text-center">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground hover:text-foreground h-7 w-7 p-0"
                  title="Edit user"
                  onClick={e => {
                    e.stopPropagation();
                    onRowDoubleClick(user);
                  }}
                >
                  <Pencil className="size-3.5" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
