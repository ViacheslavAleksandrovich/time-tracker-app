import { useCallback, useMemo } from 'react';

import { type SortingState } from '@tanstack/react-table';

import {
  DEFAULT_TEAM_REPORT_FILTERS,
  type RangeFilter,
  type TeamReportFilters,
} from '@/modules/dashboard/types/team-report.types';
import { decodeNumber, encodeNumber, useUrlParams } from '@/shared/hooks/useUrlParams';

const now = new Date();
const CURRENT_YEAR = now.getFullYear();
const CURRENT_MONTH = now.getMonth() + 1;

const PARAM = {
  search: 'q',
  year: 'year',
  month: 'month',
  employees: 'emp',
  projects: 'proj',
  pms: 'pm',
  formats: 'fmt',
  totalMin: 'total_min',
  totalMax: 'total_max',
  empPctMin: 'pct_min',
  empPctMax: 'pct_max',
  ptoMin: 'pto_min',
  ptoMax: 'pto_max',
  weekMin: (n: number) => `w${n}_min`,
  weekMax: (n: number) => `w${n}_max`,
  sort: 'sort',
} as const;

const WEEK_PARAM_RE = /^w(\d+)_(min|max)$/;

function serializeSorting(sorting: SortingState): string | null {
  if (sorting.length === 0) return null;
  return sorting.map(s => `${s.id}:${s.desc ? 'desc' : 'asc'}`).join(',');
}

function deserializeSorting(raw: string | null): SortingState {
  if (!raw) return [];
  return raw
    .split(',')
    .map(part => {
      const [id, dir] = part.split(':');
      if (!id) return null;
      return { id, desc: dir === 'desc' };
    })
    .filter((s): s is { id: string; desc: boolean } => s !== null);
}

function readFilters(params: URLSearchParams): TeamReportFilters {
  const weekRanges: Record<number, RangeFilter> = {};
  for (const [key] of params.entries()) {
    const m = WEEK_PARAM_RE.exec(key);
    if (!m) continue;
    const idx = Number(m[1]);
    if (!weekRanges[idx]) weekRanges[idx] = { min: null, max: null };
    weekRanges[idx][m[2] as 'min' | 'max'] = decodeNumber(params.get(key));
  }

  return {
    selectedEmployeeIds: params.get(PARAM.employees)?.split(',').filter(Boolean) ?? [],
    selectedProjectIds: params.get(PARAM.projects)?.split(',').filter(Boolean) ?? [],
    selectedPmIds: params.get(PARAM.pms)?.split(',').filter(Boolean) ?? [],
    selectedFormats: params.get(PARAM.formats)?.split(',').filter(Boolean) ?? [],
    totalRange: {
      min: decodeNumber(params.get(PARAM.totalMin)),
      max: decodeNumber(params.get(PARAM.totalMax)),
    },
    employedTimeRange: {
      min: decodeNumber(params.get(PARAM.empPctMin)),
      max: decodeNumber(params.get(PARAM.empPctMax)),
    },
    ptoHoursRange: {
      min: decodeNumber(params.get(PARAM.ptoMin)),
      max: decodeNumber(params.get(PARAM.ptoMax)),
    },
    weekRanges,
  };
}

function applyFilters(params: URLSearchParams, filters: TeamReportFilters): void {
  const lists: [string, string[]][] = [
    [PARAM.employees, filters.selectedEmployeeIds],
    [PARAM.projects, filters.selectedProjectIds],
    [PARAM.pms, filters.selectedPmIds],
    [PARAM.formats, filters.selectedFormats],
  ];

  for (const [key, values] of lists) {
    if (values.length > 0) params.set(key, values.join(','));
    else params.delete(key);
  }

  const ranges: [string, string, number | null, number | null][] = [
    [PARAM.totalMin, PARAM.totalMax, filters.totalRange.min, filters.totalRange.max],
    [
      PARAM.empPctMin,
      PARAM.empPctMax,
      filters.employedTimeRange.min,
      filters.employedTimeRange.max,
    ],
    [PARAM.ptoMin, PARAM.ptoMax, filters.ptoHoursRange.min, filters.ptoHoursRange.max],
  ];

  for (const [minKey, maxKey, minVal, maxVal] of ranges) {
    const min = encodeNumber(minVal);
    const max = encodeNumber(maxVal);
    if (min !== null) params.set(minKey, min);
    else params.delete(minKey);
    if (max !== null) params.set(maxKey, max);
    else params.delete(maxKey);
  }

  const keysToDelete: string[] = [];
  for (const [key] of params.entries()) {
    if (WEEK_PARAM_RE.test(key)) keysToDelete.push(key);
  }
  for (const key of keysToDelete) params.delete(key);

  for (const [weekIndex, range] of Object.entries(filters.weekRanges)) {
    const min = encodeNumber(range.min);
    const max = encodeNumber(range.max);
    if (min !== null) params.set(PARAM.weekMin(Number(weekIndex)), min);
    if (max !== null) params.set(PARAM.weekMax(Number(weekIndex)), max);
  }
}

export interface TeamReportUrlState {
  search: string;
  year: number;
  month: number;
  filters: TeamReportFilters;
  sorting: SortingState;
  setSearch: (value: string) => void;
  setMonth: (year: number, month: number) => void;
  setFilters: (filters: TeamReportFilters) => void;
  setSorting: (updater: SortingState | ((prev: SortingState) => SortingState)) => void;
}

export function useTeamReportUrlState(): TeamReportUrlState {
  const { rawParams, get, set } = useUrlParams();

  const params = useMemo(() => new URLSearchParams(rawParams), [rawParams]);

  const search = get(PARAM.search) ?? '';
  const year = useMemo(() => decodeNumber(params.get(PARAM.year)) ?? CURRENT_YEAR, [params]);
  const month = useMemo(() => decodeNumber(params.get(PARAM.month)) ?? CURRENT_MONTH, [params]);
  const filters = useMemo(() => readFilters(params), [params]);
  const sorting = useMemo(() => deserializeSorting(params.get(PARAM.sort)), [params]);

  const setSearch = useCallback(
    (value: string) =>
      set(p => {
        if (value.trim()) p.set(PARAM.search, value);
        else p.delete(PARAM.search);
      }),
    [set]
  );

  const setMonth = useCallback(
    (newYear: number, newMonth: number) =>
      set(p => {
        if (newYear !== CURRENT_YEAR) p.set(PARAM.year, String(newYear));
        else p.delete(PARAM.year);
        if (newMonth !== CURRENT_MONTH) p.set(PARAM.month, String(newMonth));
        else p.delete(PARAM.month);
      }),
    [set]
  );

  const setFilters = useCallback(
    (next: TeamReportFilters) => set(p => applyFilters(p, next)),
    [set]
  );

  const setSorting = useCallback(
    (updater: SortingState | ((prev: SortingState) => SortingState)) =>
      set(p => {
        const current = deserializeSorting(p.get(PARAM.sort));
        const next = typeof updater === 'function' ? updater(current) : updater;
        const serialized = serializeSorting(next);
        if (serialized) p.set(PARAM.sort, serialized);
        else p.delete(PARAM.sort);
      }),
    [set]
  );

  return { search, year, month, filters, sorting, setSearch, setMonth, setFilters, setSorting };
}

export { DEFAULT_TEAM_REPORT_FILTERS };
