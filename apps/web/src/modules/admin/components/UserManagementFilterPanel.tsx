import { Filter, X } from 'lucide-react';

import { Popover, PopoverContent, PopoverTrigger } from '@ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@ui/select';

import { cn } from '@lib/utils';

import type { AdminFilters } from '../hooks/useAdminUrlState';
import type { AdminUserRole, AdminUserStatus, AdminUserWorkFormat } from '../types/admin.types';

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

const IS_ACTIVE_OPTIONS = [
  { value: 'true', label: 'Active accounts' },
  { value: 'false', label: 'Inactive accounts' },
];

interface UserManagementFilterPanelProps {
  filters: AdminFilters;
  onFiltersChange: (filters: AdminFilters) => void;
  onReset: () => void;
}

function countActiveFilters(filters: AdminFilters): number {
  let count = 0;
  if (filters.role) count++;
  if (filters.status) count++;
  if (filters.workFormat) count++;
  if (filters.isActive !== undefined) count++;
  return count;
}

export function UserManagementFilterPanel({
  filters,
  onFiltersChange,
  onReset,
}: UserManagementFilterPanelProps) {
  const activeCount = countActiveFilters(filters);

  const update = (patch: Partial<AdminFilters>) => {
    onFiltersChange({ ...filters, ...patch });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Popover>
        <PopoverTrigger asChild>
          <button
            className={cn(
              'border-border bg-background hover:bg-muted flex h-10 w-10 shrink-0 items-center justify-center rounded-md border transition-colors',
              activeCount > 0 && 'bg-muted'
            )}
          >
            <Filter
              className={cn(
                'size-4 shrink-0 transition-colors',
                activeCount > 0 ? 'text-muted-foreground' : 'text-foreground'
              )}
            />
          </button>
        </PopoverTrigger>

        <PopoverContent className="w-72 p-4" align="start">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-onest text-sm font-semibold">Filters</p>
            {activeCount > 0 && (
              <button
                className="text-muted-foreground hover:text-foreground text-xs transition-colors"
                onClick={onReset}
              >
                Clear all
              </button>
            )}
          </div>

          <div className="space-y-3">
            {/* Role */}
            <div className="space-y-1">
              <label className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                Role
              </label>
              <Select
                value={filters.role ?? ''}
                onValueChange={val => update({ role: val ? (val as AdminUserRole) : undefined })}
              >
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue placeholder="Any role" />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {filters.role && (
                <button
                  className="text-muted-foreground hover:text-foreground text-xs"
                  onClick={() => update({ role: undefined })}
                >
                  Clear
                </button>
              )}
            </div>

            {/* Status */}
            <div className="space-y-1">
              <label className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                Status
              </label>
              <Select
                value={filters.status ?? ''}
                onValueChange={val =>
                  update({ status: val ? (val as AdminUserStatus) : undefined })
                }
              >
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue placeholder="Any status" />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {filters.status && (
                <button
                  className="text-muted-foreground hover:text-foreground text-xs"
                  onClick={() => update({ status: undefined })}
                >
                  Clear
                </button>
              )}
            </div>

            {/* Work Format */}
            <div className="space-y-1">
              <label className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                Work Format
              </label>
              <Select
                value={filters.workFormat ?? ''}
                onValueChange={val =>
                  update({ workFormat: val ? (val as AdminUserWorkFormat) : undefined })
                }
              >
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue placeholder="Any format" />
                </SelectTrigger>
                <SelectContent>
                  {WORK_FORMAT_OPTIONS.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {filters.workFormat && (
                <button
                  className="text-muted-foreground hover:text-foreground text-xs"
                  onClick={() => update({ workFormat: undefined })}
                >
                  Clear
                </button>
              )}
            </div>

            {/* Is Active */}
            <div className="space-y-1">
              <label className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                Account Access
              </label>
              <Select
                value={filters.isActive !== undefined ? String(filters.isActive) : ''}
                onValueChange={val =>
                  update({
                    isActive: val === '' ? undefined : val === 'true',
                  })
                }
              >
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue placeholder="Any" />
                </SelectTrigger>
                <SelectContent>
                  {IS_ACTIVE_OPTIONS.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {filters.isActive !== undefined && (
                <button
                  className="text-muted-foreground hover:text-foreground text-xs"
                  onClick={() => update({ isActive: undefined })}
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </PopoverContent>
      </Popover>

      {/* Active filter chips */}
      {filters.role && (
        <Chip label={`Role: ${filters.role}`} onRemove={() => update({ role: undefined })} />
      )}
      {filters.status && (
        <Chip label={`Status: ${filters.status}`} onRemove={() => update({ status: undefined })} />
      )}
      {filters.workFormat && (
        <Chip
          label={filters.workFormat === 'FULL_TIME' ? 'Full-time' : 'Part-time'}
          onRemove={() => update({ workFormat: undefined })}
        />
      )}
      {filters.isActive !== undefined && (
        <Chip
          label={filters.isActive ? 'Active accounts' : 'Inactive accounts'}
          onRemove={() => update({ isActive: undefined })}
        />
      )}
    </div>
  );
}

interface ChipProps {
  label: string;
  onRemove: () => void;
  className?: string;
}

function Chip({ label, onRemove, className }: ChipProps) {
  return (
    <span
      className={cn(
        'bg-secondary text-secondary-foreground flex h-7 items-center gap-1 rounded-full border px-2.5 text-xs font-medium',
        className
      )}
    >
      {label}
      <button
        className="text-muted-foreground hover:text-foreground transition-colors"
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
      >
        <X className="size-3" />
      </button>
    </span>
  );
}
