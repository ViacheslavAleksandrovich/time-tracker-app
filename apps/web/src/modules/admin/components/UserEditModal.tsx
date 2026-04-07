import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { format } from 'date-fns';
import { User } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@ui/avatar';
import { Button } from '@ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@ui/dialog';
import { Label } from '@ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@ui/select';
import { Switch } from '@ui/switch';

import { cn } from '@lib/utils';

import { useUpdateUser } from '../hooks/useUpdateUser';
import type {
  AdminUser,
  AdminUserRole,
  AdminUserStatus,
  AdminUserWorkFormat,
  UpdateUserDto,
} from '../types/admin.types';
import { UserRoleBadge, UserStatusBadge } from './UserBadges';

const ROLE_OPTIONS: { value: AdminUserRole; label: string }[] = [
  { value: 'EMPLOYEE', label: 'Employee' },
  { value: 'MANAGER', label: 'Manager' },
  { value: 'HR', label: 'HR' },
  { value: 'ACCOUNTANT', label: 'Accountant' },
  { value: 'ADMIN', label: 'Admin' },
];

const STATUS_OPTIONS: { value: AdminUserStatus; label: string }[] = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
];

const WORK_FORMAT_OPTIONS: { value: AdminUserWorkFormat; label: string }[] = [
  { value: 'FULL_TIME', label: 'Full-time' },
  { value: 'PART_TIME', label: 'Part-time' },
];

interface EditFormValues {
  realName: string;
  username: string;
  discordId: string;
  role: AdminUserRole;
  isActive: boolean;
  status: AdminUserStatus;
  workFormat: AdminUserWorkFormat;
}

interface ReadOnlyFieldProps {
  label: string;
  value: React.ReactNode;
}

function ReadOnlyField({ label, value }: ReadOnlyFieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-muted-foreground text-[11px] font-medium tracking-wide uppercase">
        {label}
      </span>
      <span className="font-onest text-foreground text-[14px] break-all">{value ?? '—'}</span>
    </div>
  );
}

interface UserEditModalProps {
  user: AdminUser | null;
  onClose: () => void;
}

export function UserEditModal({ user, onClose }: UserEditModalProps) {
  const { mutate: updateUser, isPending } = useUpdateUser();

  const { register, handleSubmit, setValue, control, reset } = useForm<EditFormValues>();

  const watchedRole = useWatch({ control, name: 'role' });
  const watchedWorkFormat = useWatch({ control, name: 'workFormat' });
  const watchedStatus = useWatch({ control, name: 'status' });
  const watchedIsActive = useWatch({ control, name: 'isActive' });

  useEffect(() => {
    if (user) {
      reset({
        realName: user.realName ?? '',
        username: user.username ?? '',
        discordId: user.discordId ?? '',
        role: user.role,
        isActive: user.isActive,
        status: user.status,
        workFormat: user.workFormat,
      });
    }
  }, [user, reset]);

  if (!user) return null;

  const onSubmit = (values: EditFormValues) => {
    const dto: UpdateUserDto = {
      realName: values.realName.trim() || undefined,
      username: values.username.trim() || undefined,
      discordId: values.discordId.trim() || undefined,
      role: values.role,
      isActive: values.isActive,
      status: values.status,
      workFormat: values.workFormat,
    };

    updateUser(
      { id: user.id, dto },
      {
        onSuccess: () => onClose(),
      }
    );
  };

  return (
    <Dialog open={!!user} onOpenChange={open => !open && onClose()}>
      <DialogContent
        aria-describedby={undefined}
        className="flex max-h-[calc(100dvh-2rem)] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-lg sm:rounded-xl"
      >
        <DialogHeader className="border-border shrink-0 border-b px-5 py-4">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={user.avatarUrl ?? undefined} alt={user.realName ?? 'User'} />
              <AvatarFallback>
                <User className="size-4" />
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1 pr-8">
              <div className="flex items-baseline gap-2">
                <DialogTitle className="font-exo2 truncate text-[16px] leading-tight font-semibold">
                  {user.realName ?? <span className="text-muted-foreground italic">No name</span>}
                </DialogTitle>
                <div className="flex shrink-0 items-center gap-1.5">
                  <UserRoleBadge role={user.role} />
                  {!user.isActive && (
                    <span className="border-destructive/20 bg-destructive/10 text-destructive inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium">
                      Inactive
                    </span>
                  )}
                </div>
              </div>
              <p className="text-muted-foreground truncate text-[13px]">{user.email ?? '—'}</p>
            </div>
          </div>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex min-h-0 flex-1 flex-col"
          id="user-edit-form"
        >
          <div className="flex min-h-0 flex-1 flex-col gap-0 overflow-y-auto">
            <div className="border-border border-b px-5 py-4">
              <p className="font-onest text-muted-foreground mb-3 text-[11px] font-semibold tracking-wider uppercase">
                Read-only info
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <ReadOnlyField
                  label="User ID"
                  value={<span className="font-mono text-[12px]">{user.id}</span>}
                />
                <ReadOnlyField
                  label="Auth Provider"
                  value={user.authProvider?.toLowerCase() ?? '—'}
                />
                <ReadOnlyField
                  label="Created"
                  value={format(new Date(user.createdAt), 'MMM d, yyyy · HH:mm')}
                />
                <ReadOnlyField
                  label="Updated"
                  value={format(new Date(user.updatedAt), 'MMM d, yyyy · HH:mm')}
                />
                <ReadOnlyField
                  label="Current Status"
                  value={<UserStatusBadge status={user.status} />}
                />
                <ReadOnlyField
                  label="Session active"
                  value={
                    <span
                      className={cn(
                        'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium',
                        user.hasRefreshToken
                          ? 'border border-[#16A34A]/20 bg-[#16A34A]/10 text-[#16A34A]'
                          : 'bg-muted text-muted-foreground border'
                      )}
                    >
                      {user.hasRefreshToken ? 'Logged in' : 'No session'}
                    </span>
                  }
                />
              </div>
            </div>

            <div className="px-5 py-4">
              <p className="font-onest text-muted-foreground mb-4 text-[11px] font-semibold tracking-wider uppercase">
                Editable fields
              </p>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="realName" className="font-onest text-[13px] font-medium">
                    Full Name
                  </Label>
                  <input
                    id="realName"
                    {...register('realName')}
                    placeholder="e.g. John Doe"
                    className="border-border bg-background font-onest placeholder:text-muted-foreground h-9 w-full rounded-md border px-3 text-[14px] focus:ring-1 focus:ring-[#4E916B] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="username" className="font-onest text-[13px] font-medium">
                    Username
                  </Label>
                  <input
                    id="username"
                    {...register('username')}
                    placeholder="e.g. john_doe"
                    className="border-border bg-background font-onest placeholder:text-muted-foreground h-9 w-full rounded-md border px-3 text-[14px] focus:ring-1 focus:ring-[#4E916B] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="discordId" className="font-onest text-[13px] font-medium">
                    Discord ID
                  </Label>
                  <input
                    id="discordId"
                    {...register('discordId')}
                    placeholder="e.g. john_doe#1234"
                    className="border-border bg-background font-onest placeholder:text-muted-foreground h-9 w-full rounded-md border px-3 text-[14px] focus:ring-1 focus:ring-[#4E916B] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="flex w-full flex-col gap-1.5 sm:flex-1">
                    <Label className="font-onest text-[13px] font-medium">Role</Label>
                    <Select
                      value={watchedRole ?? ''}
                      onValueChange={val => setValue('role', val as AdminUserRole)}
                    >
                      <SelectTrigger className="h-9 w-full text-[14px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ROLE_OPTIONS.map(opt => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex w-full flex-col gap-1.5 sm:flex-1">
                    <Label className="font-onest text-[13px] font-medium">Work Format</Label>
                    <Select
                      value={watchedWorkFormat ?? ''}
                      onValueChange={val => setValue('workFormat', val as AdminUserWorkFormat)}
                    >
                      <SelectTrigger className="h-9 w-full text-[14px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {WORK_FORMAT_OPTIONS.map(opt => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex w-full flex-col gap-1.5 sm:flex-1">
                    <Label className="font-onest text-[13px] font-medium">Status</Label>
                    <Select
                      value={watchedStatus ?? ''}
                      onValueChange={val => setValue('status', val as AdminUserStatus)}
                    >
                      <SelectTrigger className="h-9 w-full text-[14px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map(opt => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border px-4 py-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-onest text-[14px] font-medium">Account Access</span>
                    <span className="text-muted-foreground font-onest text-[12px]">
                      {watchedIsActive
                        ? 'User can log in to the platform'
                        : 'User is blocked from logging in'}
                    </span>
                  </div>
                  <Switch
                    checked={watchedIsActive}
                    onCheckedChange={(val: boolean) => setValue('isActive', val)}
                    className="data-[state=checked]:bg-[#4E916B]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="border-border flex shrink-0 items-center justify-end gap-2 border-t px-5 py-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-[#4E916B] text-white hover:bg-[#3d7556]"
            >
              {isPending ? 'Saving…' : 'Save changes'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
