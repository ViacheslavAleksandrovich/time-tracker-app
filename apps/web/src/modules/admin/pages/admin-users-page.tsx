import { useState } from 'react';

import { Search, Users, X } from 'lucide-react';

import { Separator } from '@components/ui';

import { cn } from '@lib/utils';

import { EmptyState } from '@/shared/components/empty-state';
import { ErrorState } from '@/shared/components/error-state';
import { useIsMobile } from '@/shared/hooks/use-mobile';
import { useIsTablet } from '@/shared/hooks/use-tablet';

import { UserEditModal } from '../components/UserEditModal';
import { UserManagementCards } from '../components/UserManagementCards';
import { UserManagementCardsSkeleton } from '../components/UserManagementCardsSkeleton';
import { UserManagementFilterPanel } from '../components/UserManagementFilterPanel';
import { UserManagementTable } from '../components/UserManagementTable';
import { UserManagementTableSkeleton } from '../components/UserManagementTableSkeleton';
import { useAdminUrlState } from '../hooks/useAdminUrlState';
import { useAdminUsers } from '../hooks/useAdminUsers';
import type { AdminUser } from '../types/admin.types';

const PAGE_SIZE = 20;
const PAGE_TITLE = 'User Management';
const PAGE_SUBTITLE = 'Admin-only · View, edit and manage all registered users.';
const EMPTY_MESSAGE = 'No users match your current filters.';
const ERROR_MESSAGE = 'Failed to load users. Please try again.';

export function AdminUsersPage() {
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const useCards = isMobile || isTablet;
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  const {
    search,
    sortBy,
    sortOrder,
    page,
    filters,
    isPending,
    setSearch,
    toggleSort,
    setPage,
    setFilters,
    resetFilters,
  } = useAdminUrlState();

  const params = {
    search: search.trim() || undefined,
    ...filters,
    sortBy,
    sortOrder,
    page,
    pageSize: PAGE_SIZE,
  };

  const { data, isLoading, isFetching, isError, refetch } = useAdminUsers(params);

  const users = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  const isContentDimmed = (isPending || isFetching) && !isLoading;
  const showSkeleton = isLoading;
  const showEmpty = !isLoading && !isPending && !isFetching && !isError && users.length === 0;
  const showError = !isLoading && isError;
  const showContent = !isLoading && !isError && users.length > 0;

  const handleRowAction = (user: AdminUser) => {
    setSelectedUser(user);
  };

  return (
    <div className="flex h-full flex-col gap-4 p-4 md:gap-4 md:p-6">
      <UserEditModal user={selectedUser} onClose={() => setSelectedUser(null)} />
      <div className="flex flex-col gap-1">
        <h1 className="font-exo2 text-foreground text-[18px] leading-5.5 font-bold">
          {PAGE_TITLE} 🛡️
        </h1>
        <p className="font-onest text-muted-foreground text-[14px] leading-4.5 font-normal">
          {PAGE_SUBTITLE}
        </p>
      </div>

      <Separator />

      {/* Filter + Search row */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <UserManagementFilterPanel
            filters={filters}
            onFiltersChange={setFilters}
            onReset={resetFilters}
            users={users}
          />

          {/* Search input */}
          <div className="border-border bg-background flex h-10 max-w-126.25 min-w-0 flex-1 items-center gap-2 rounded-md border px-3">
            <Search className="text-muted-foreground size-4 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, email, username…"
              className="font-onest text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-[14px] leading-6 font-normal focus:outline-none"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="text-muted-foreground hover:text-foreground shrink-0 transition-colors"
                aria-label="Clear search"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content card */}
      <div
        className={cn(
          'border-border bg-card relative flex min-h-0 flex-1 flex-col rounded-lg border shadow-sm',
          isContentDimmed && 'pointer-events-none opacity-60'
        )}
      >
        {showSkeleton &&
          (useCards ? <UserManagementCardsSkeleton /> : <UserManagementTableSkeleton />)}

        {/* Overlay spinner while refetching with existing data */}
        {isFetching && !isLoading && users.length > 0 && (
          <div className="bg-card/60 absolute inset-0 z-10 flex items-center justify-center rounded-lg backdrop-blur-[1px]">
            <div className="border-border size-8 animate-spin rounded-full border-2 border-t-[#4E916B]" />
          </div>
        )}

        {showError && (
          <ErrorState
            message={ERROR_MESSAGE}
            onRetry={() => void refetch()}
            className="animate-in fade-in-0 duration-200"
          />
        )}

        {showEmpty && (
          <EmptyState
            icon={<Users className="text-muted-foreground size-12" />}
            message={EMPTY_MESSAGE}
            className="animate-in fade-in-0 duration-200"
          />
        )}

        {showContent && (
          <div className="animate-in fade-in-0 flex min-h-0 flex-1 flex-col overflow-auto duration-200">
            {useCards ? (
              <UserManagementCards users={users} onCardDoubleClick={handleRowAction} />
            ) : (
              <UserManagementTable
                users={users}
                sortBy={sortBy}
                sortOrder={sortOrder}
                onToggleSort={toggleSort}
                onRowDoubleClick={handleRowAction}
              />
            )}
          </div>
        )}
      </div>

      {/* Pagination */}
      {!isLoading && !isError && totalPages > 1 && (
        <div className="flex shrink-0 items-center justify-between gap-4">
          <p className="font-onest text-muted-foreground text-[14px]">
            Page {page} of {totalPages} · {total} total users
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page <= 1 || isPending || isFetching}
              className="border-border hover:bg-muted disabled:text-muted-foreground font-onest flex h-9 items-center rounded-md border px-3 text-[14px] transition-colors disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => setPage(page + 1)}
              disabled={page >= totalPages || isPending || isFetching}
              className="border-border hover:bg-muted disabled:text-muted-foreground font-onest flex h-9 items-center rounded-md border px-3 text-[14px] transition-colors disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
