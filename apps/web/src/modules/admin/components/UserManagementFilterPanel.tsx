import { useState } from 'react';

import {
  Blocks,
  Github,
  Hash,
  Mail,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  User,
} from 'lucide-react';

import {
  BaseFilterPanel,
  type FilterChip,
  FilterChipList,
  type FilterColumnDef,
  FilterPanelLayout,
  OptionList,
  SuggestionList,
} from '@/shared/components/base-filter-panel';

import type { AdminFilters } from '../hooks/useAdminUrlState';
import type {
  AdminAuthProvider,
  AdminUser,
  AdminUserRole,
  AdminUserStatus,
  AdminUserWorkFormat,
} from '../types/admin.types';

type FilterColumn =
  | 'name'
  | 'username'
  | 'discordId'
  | 'email'
  | 'role'
  | 'status'
  | 'workFormat'
  | 'isActive'
  | 'authProvider';

interface ColumnDef {
  key: FilterColumn;
  label: string;
  icon: React.ReactNode;
}

const COLUMNS: ColumnDef[] = [
  { key: 'name', label: 'Name', icon: <User className="size-4 shrink-0" /> },
  { key: 'username', label: 'Username', icon: <Hash className="size-4 shrink-0" /> },
  { key: 'discordId', label: 'Discord ID', icon: <MessageSquare className="size-4 shrink-0" /> },
  { key: 'email', label: 'Email', icon: <Mail className="size-4 shrink-0" /> },
  { key: 'role', label: 'Role', icon: <ShieldCheck className="size-4 shrink-0" /> },
  { key: 'status', label: 'Status', icon: <Blocks className="size-4 shrink-0" /> },
  { key: 'workFormat', label: 'Work Format', icon: <User className="size-4 shrink-0" /> },
  { key: 'isActive', label: 'Account Access', icon: <ShieldAlert className="size-4 shrink-0" /> },
  { key: 'authProvider', label: 'Auth Provider', icon: <Github className="size-4 shrink-0" /> },
];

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

const IS_ACTIVE_OPTIONS: { value: string; label: string }[] = [
  { value: 'true', label: 'Active accounts' },
  { value: 'false', label: 'Inactive accounts' },
];

const AUTH_PROVIDER_OPTIONS: { value: AdminAuthProvider; label: string }[] = [
  { value: 'GOOGLE', label: 'Google' },
  { value: 'GITHUB', label: 'GitHub' },
];

function countActiveFilters(filters: AdminFilters): number {
  let count = 0;
  if (filters.name) count++;
  if (filters.username) count++;
  if (filters.discordId) count++;
  if (filters.email) count++;
  if (filters.role) count++;
  if (filters.status) count++;
  if (filters.workFormat) count++;
  if (filters.isActive !== undefined) count++;
  if (filters.authProvider) count++;
  return count;
}

interface UserManagementFilterPanelProps {
  filters: AdminFilters;
  onFiltersChange: (filters: AdminFilters) => void;
  onReset: () => void;
  users: AdminUser[];
}

export function UserManagementFilterPanel({
  filters,
  onFiltersChange,
  onReset,
  users,
}: UserManagementFilterPanelProps) {
  function update(patch: Partial<AdminFilters>) {
    onFiltersChange({ ...filters, ...patch });
  }

  return (
    <BaseFilterPanel
      activeCount={countActiveFilters(filters)}
      onReset={onReset}
      content={<AdminFilterPanelContent filters={filters} onUpdate={update} users={users} />}
      chips={<AdminFilterChips filters={filters} onUpdate={update} />}
    />
  );
}

interface AdminFilterPanelContentProps {
  filters: AdminFilters;
  onUpdate: (patch: Partial<AdminFilters>) => void;
  users: AdminUser[];
}

function AdminFilterPanelContent({ filters, onUpdate, users }: AdminFilterPanelContentProps) {
  const [colSearch, setColSearch] = useState('');

  const columnDefs: FilterColumnDef[] = COLUMNS.map(col => ({
    id: col.key,
    label: col.label,
    icon: col.icon,
    hasFilter: isColActive(col.key, filters),
  }));

  return (
    <FilterPanelLayout columns={columnDefs} onColumnChange={() => setColSearch('')}>
      {activeId => (
        <RightPanel
          activeCol={activeId as FilterColumn}
          filters={filters}
          colSearch={colSearch}
          onColSearchChange={setColSearch}
          onUpdate={onUpdate}
          users={users}
        />
      )}
    </FilterPanelLayout>
  );
}

interface RightPanelProps {
  activeCol: FilterColumn;
  filters: AdminFilters;
  colSearch: string;
  onColSearchChange: (v: string) => void;
  onUpdate: (patch: Partial<AdminFilters>) => void;
  users: AdminUser[];
}

function RightPanel({
  activeCol,
  filters,
  colSearch,
  onColSearchChange,
  onUpdate,
  users,
}: RightPanelProps) {
  if (activeCol === 'name') {
    const options = Array.from(new Set(users.map(u => u.realName).filter(Boolean))) as string[];
    return (
      <SuggestionList
        options={options}
        selected={filters.name}
        search={colSearch}
        onSearchChange={onColSearchChange}
        onSelect={val => onUpdate({ name: val })}
      />
    );
  }

  if (activeCol === 'username') {
    const options = Array.from(new Set(users.map(u => u.username).filter(Boolean))) as string[];
    return (
      <SuggestionList
        options={options}
        selected={filters.username}
        search={colSearch}
        onSearchChange={onColSearchChange}
        onSelect={val => onUpdate({ username: val })}
      />
    );
  }

  if (activeCol === 'discordId') {
    const options = Array.from(new Set(users.map(u => u.discordId).filter(Boolean))) as string[];
    return (
      <SuggestionList
        options={options}
        selected={filters.discordId}
        search={colSearch}
        onSearchChange={onColSearchChange}
        onSelect={val => onUpdate({ discordId: val })}
      />
    );
  }

  if (activeCol === 'email') {
    const options = Array.from(new Set(users.map(u => u.email).filter(Boolean))) as string[];
    return (
      <SuggestionList
        options={options}
        selected={filters.email}
        search={colSearch}
        onSearchChange={onColSearchChange}
        onSelect={val => onUpdate({ email: val })}
      />
    );
  }

  if (activeCol === 'role') {
    return (
      <OptionList
        options={ROLE_OPTIONS}
        selected={filters.role}
        search={colSearch}
        onSearchChange={onColSearchChange}
        onSelect={val => onUpdate({ role: val as AdminUserRole | undefined })}
      />
    );
  }

  if (activeCol === 'status') {
    return (
      <OptionList
        options={STATUS_OPTIONS}
        selected={filters.status}
        search={colSearch}
        onSearchChange={onColSearchChange}
        onSelect={val => onUpdate({ status: val as AdminUserStatus | undefined })}
      />
    );
  }

  if (activeCol === 'workFormat') {
    return (
      <OptionList
        options={WORK_FORMAT_OPTIONS}
        selected={filters.workFormat}
        search={colSearch}
        onSearchChange={onColSearchChange}
        onSelect={val => onUpdate({ workFormat: val as AdminUserWorkFormat | undefined })}
      />
    );
  }

  if (activeCol === 'isActive') {
    const current = filters.isActive !== undefined ? String(filters.isActive) : undefined;
    return (
      <OptionList
        options={IS_ACTIVE_OPTIONS}
        selected={current}
        search={colSearch}
        onSearchChange={onColSearchChange}
        onSelect={val => onUpdate({ isActive: val === undefined ? undefined : val === 'true' })}
      />
    );
  }

  if (activeCol === 'authProvider') {
    return (
      <OptionList
        options={AUTH_PROVIDER_OPTIONS}
        selected={filters.authProvider}
        search={colSearch}
        onSearchChange={onColSearchChange}
        onSelect={val => onUpdate({ authProvider: val as AdminAuthProvider | undefined })}
      />
    );
  }

  return null;
}

const ROLE_LABEL: Record<AdminUserRole, string> = {
  EMPLOYEE: 'Employee',
  MANAGER: 'Manager',
  HR: 'HR',
  ACCOUNTANT: 'Accountant',
  ADMIN: 'Admin',
};
const STATUS_LABEL: Record<AdminUserStatus, string> = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
};
const FORMAT_LABEL: Record<AdminUserWorkFormat, string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
};
const PROVIDER_LABEL: Record<AdminAuthProvider, string> = {
  GOOGLE: 'Google',
  GITHUB: 'GitHub',
};

interface AdminFilterChipsProps {
  filters: AdminFilters;
  onUpdate: (patch: Partial<AdminFilters>) => void;
}

function AdminFilterChips({ filters, onUpdate }: AdminFilterChipsProps) {
  const chips: FilterChip[] = [];

  if (filters.name)
    chips.push({
      key: 'name',
      label: `Name: ${filters.name}`,
      onRemove: () => onUpdate({ name: undefined }),
    });
  if (filters.username)
    chips.push({
      key: 'username',
      label: `Username: ${filters.username}`,
      onRemove: () => onUpdate({ username: undefined }),
    });
  if (filters.discordId)
    chips.push({
      key: 'discordId',
      label: `Discord: ${filters.discordId}`,
      onRemove: () => onUpdate({ discordId: undefined }),
    });
  if (filters.email)
    chips.push({
      key: 'email',
      label: `Email: ${filters.email}`,
      onRemove: () => onUpdate({ email: undefined }),
    });
  if (filters.role)
    chips.push({
      key: 'role',
      label: `Role: ${ROLE_LABEL[filters.role]}`,
      onRemove: () => onUpdate({ role: undefined }),
    });
  if (filters.status)
    chips.push({
      key: 'status',
      label: `Status: ${STATUS_LABEL[filters.status]}`,
      onRemove: () => onUpdate({ status: undefined }),
    });
  if (filters.workFormat)
    chips.push({
      key: 'workFormat',
      label: FORMAT_LABEL[filters.workFormat],
      onRemove: () => onUpdate({ workFormat: undefined }),
    });
  if (filters.isActive !== undefined)
    chips.push({
      key: 'isActive',
      label: filters.isActive ? 'Active accounts' : 'Inactive accounts',
      onRemove: () => onUpdate({ isActive: undefined }),
    });
  if (filters.authProvider)
    chips.push({
      key: 'authProvider',
      label: `Provider: ${PROVIDER_LABEL[filters.authProvider]}`,
      onRemove: () => onUpdate({ authProvider: undefined }),
    });

  return <FilterChipList chips={chips} />;
}

function isColActive(col: FilterColumn, filters: AdminFilters): boolean {
  switch (col) {
    case 'name':
      return !!filters.name;
    case 'username':
      return !!filters.username;
    case 'discordId':
      return !!filters.discordId;
    case 'email':
      return !!filters.email;
    case 'role':
      return !!filters.role;
    case 'status':
      return !!filters.status;
    case 'workFormat':
      return !!filters.workFormat;
    case 'isActive':
      return filters.isActive !== undefined;
    case 'authProvider':
      return !!filters.authProvider;
    default:
      return false;
  }
}
