import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { useSearchParams } from 'react-router-dom';

import type {
  AdminUserRole,
  AdminUserSortField,
  AdminUserStatus,
  AdminUserWorkFormat,
  SortOrder,
} from '../types/admin.types';

export interface AdminFilters {
  role?: AdminUserRole;
  status?: AdminUserStatus;
  workFormat?: AdminUserWorkFormat;
  isActive?: boolean;
}

export interface AdminUrlState {
  search: string;
  sortBy: AdminUserSortField;
  sortOrder: SortOrder;
  page: number;
  filters: AdminFilters;
  isPending: boolean;
  setSearch: (value: string) => void;
  setSortBy: (field: AdminUserSortField) => void;
  toggleSort: (field: AdminUserSortField) => void;
  setPage: (page: number) => void;
  setFilters: (filters: AdminFilters) => void;
  resetFilters: () => void;
}

const DEFAULT_SORT_BY: AdminUserSortField = 'isActive';
const DEFAULT_SORT_ORDER: SortOrder = 'asc';
const DEFAULT_PAGE = 1;
const SEARCH_DEBOUNCE_MS = 400;

export function useAdminUrlState(): AdminUrlState {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const searchParam = searchParams.get('search') ?? '';
  const sortByParam = (searchParams.get('sortBy') as AdminUserSortField) ?? DEFAULT_SORT_BY;
  const sortOrderParam = (searchParams.get('sortOrder') as SortOrder) ?? DEFAULT_SORT_ORDER;
  const pageParam = parseInt(searchParams.get('page') ?? String(DEFAULT_PAGE), 10);
  const roleParam = (searchParams.get('role') as AdminUserRole) || undefined;
  const statusParam = (searchParams.get('status') as AdminUserStatus) || undefined;
  const workFormatParam = (searchParams.get('workFormat') as AdminUserWorkFormat) || undefined;
  const isActiveRaw = searchParams.get('isActive');
  const isActiveParam: boolean | undefined =
    isActiveRaw === 'true' ? true : isActiveRaw === 'false' ? false : undefined;

  const [localSearch, setLocalSearch] = useState(searchParam);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setLocalSearch(searchParam);
  }, [searchParam]);

  const updateParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      startTransition(() => {
        setSearchParams(prev => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(updates)) {
            if (value === undefined || value === '') {
              next.delete(key);
            } else {
              next.set(key, value);
            }
          }
          return next;
        });
      });
    },
    [setSearchParams]
  );

  const setSearch = useCallback(
    (value: string) => {
      setLocalSearch(value);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        updateParams({ search: value.trim() || undefined, page: undefined });
      }, SEARCH_DEBOUNCE_MS);
    },
    [updateParams]
  );

  const setSortBy = useCallback(
    (field: AdminUserSortField) => {
      updateParams({ sortBy: field, page: undefined });
    },
    [updateParams]
  );

  const toggleSort = useCallback(
    (field: AdminUserSortField) => {
      if (sortByParam === field) {
        updateParams({
          sortOrder: sortOrderParam === 'asc' ? 'desc' : 'asc',
          page: undefined,
        });
      } else {
        updateParams({ sortBy: field, sortOrder: 'asc', page: undefined });
      }
    },
    [sortByParam, sortOrderParam, updateParams]
  );

  const setPage = useCallback(
    (page: number) => {
      updateParams({ page: String(page) });
    },
    [updateParams]
  );

  const setFilters = useCallback(
    (filters: AdminFilters) => {
      updateParams({
        role: filters.role,
        status: filters.status,
        workFormat: filters.workFormat,
        isActive: filters.isActive !== undefined ? String(filters.isActive) : undefined,
        page: undefined,
      });
    },
    [updateParams]
  );

  const resetFilters = useCallback(() => {
    updateParams({
      role: undefined,
      status: undefined,
      workFormat: undefined,
      isActive: undefined,
      page: undefined,
    });
  }, [updateParams]);

  return {
    search: localSearch,
    sortBy: sortByParam,
    sortOrder: sortOrderParam,
    page: isNaN(pageParam) ? DEFAULT_PAGE : pageParam,
    filters: {
      role: roleParam,
      status: statusParam,
      workFormat: workFormatParam,
      isActive: isActiveParam,
    },
    isPending,
    setSearch,
    setSortBy,
    toggleSort,
    setPage,
    setFilters,
    resetFilters,
  };
}
