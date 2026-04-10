import { useState } from 'react';

import { format } from 'date-fns';
import { Eye, EyeOff, LogOut, Pencil, User } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@ui/avatar';
import { Button } from '@ui/button';

import { cn } from '@lib/utils';

import { useForceLogout } from '../hooks/useForceLogout';
import type { AdminUser } from '../types/admin.types';
import { UserRoleBadge, UserStatusBadge } from './UserBadges';

interface UserCardProps {
  user: AdminUser;
  onDoubleClick: (user: AdminUser) => void;
}

function UserCard({ user, onDoubleClick }: UserCardProps) {
  const [showId, setShowId] = useState(false);
  const { mutate: forceLogout, isPending } = useForceLogout();

  return (
    <div
      className={cn(
        'rounded-lg border p-4 transition-colors',
        !user.isActive && 'border-destructive/20 bg-destructive/3'
      )}
      onDoubleClick={() => onDoubleClick(user)}
    >
      {/* Header row */}
      <div className="flex items-start gap-3">
        <Avatar>
          <AvatarImage src={user.avatarUrl ?? undefined} alt={user.realName ?? 'User'} />
          <AvatarFallback>
            <User className="size-4" />
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="font-onest truncate text-sm font-medium">
              {user.realName ?? <span className="text-muted-foreground italic">No name</span>}
            </p>
            {!user.isActive && (
              <span className="border-destructive/20 bg-destructive/10 text-destructive inline-flex shrink-0 items-center rounded-full border px-1.5 py-0.5 text-[10px] font-medium">
                Inactive
              </span>
            )}
          </div>
          <p className="text-muted-foreground truncate text-xs">{user.email ?? '—'}</p>
        </div>

        {/* Actions: edit + force logout */}
        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground h-7 w-7 p-0"
            title="Edit user"
            onClick={e => {
              e.stopPropagation();
              onDoubleClick(user);
            }}
          >
            <Pencil className="size-3.5" />
          </Button>
          {user.hasRefreshToken && (
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive h-7 w-7 p-0"
              title="Force logout"
              disabled={isPending}
              onClick={e => {
                e.stopPropagation();
                forceLogout(user.id);
              }}
            >
              <LogOut className="size-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Badge row */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        <UserRoleBadge role={user.role} />
        <UserStatusBadge status={user.status} />
        <span className="bg-muted text-muted-foreground inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium">
          {user.workFormat === 'FULL_TIME' ? 'Full-time' : 'Part-time'}
        </span>
        {user.authProvider && (
          <span className="bg-muted text-muted-foreground inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium capitalize">
            {user.authProvider.toLowerCase()}
          </span>
        )}
      </div>

      {/* Meta row */}
      <div className="text-muted-foreground mt-3 flex items-center justify-between text-xs">
        {/* ID reveal */}
        <button
          className="flex items-center gap-1 hover:opacity-70"
          onClick={() => setShowId(v => !v)}
        >
          {showId ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
          {showId ? <span className="font-mono break-all">{user.id}</span> : <span>Show ID</span>}
        </button>
        <span>{format(new Date(user.createdAt), 'MMM d, yyyy')}</span>
      </div>
    </div>
  );
}

interface UserManagementCardsProps {
  users: AdminUser[];
  onCardDoubleClick: (user: AdminUser) => void;
}

export function UserManagementCards({ users, onCardDoubleClick }: UserManagementCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
      {users.map(user => (
        <UserCard key={user.id} user={user} onDoubleClick={onCardDoubleClick} />
      ))}
    </div>
  );
}
