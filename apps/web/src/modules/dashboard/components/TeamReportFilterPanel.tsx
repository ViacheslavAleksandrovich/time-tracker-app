import { useEffect, useState } from 'react';

import { ArrowUpDown, X } from 'lucide-react';

import type {
  EmployeeRow,
  TeamReportFilters,
  WeekInfo,
} from '@/modules/dashboard/types/team-report.types';
import {
  DEFAULT_TEAM_REPORT_FILTERS,
  isRangeFilterActive,
} from '@/modules/dashboard/types/team-report.types';
import { BaseFilterPanel } from '@/shared/components/base-filter-panel';
import { useDebounce } from '@/shared/hooks/useDebounce';

import { FilterChips } from './filter-panel/FilterChips';
import { FilterPopoverContent } from './filter-panel/FilterPopoverContent';
import { FilterSearchInput } from './filter-panel/FilterSearchInput';

export {
  DEFAULT_TEAM_REPORT_FILTERS,
  type TeamReportFilters,
} from '@/modules/dashboard/types/team-report.types';

interface TeamReportFilterPanelProps {
  employees: EmployeeRow[];
  weeks: WeekInfo[];
  filters: TeamReportFilters;
  onFiltersChange: (filters: TeamReportFilters) => void;
  onSearchChange: (value: string) => void;
  initialSearch?: string;
  hasSorting?: boolean;
  onResetSorting?: () => void;
  rightSlot?: React.ReactNode;
}

export function TeamReportFilterPanel({
  employees,
  weeks,
  filters,
  onFiltersChange,
  onSearchChange,
  initialSearch = '',
  hasSorting = false,
  onResetSorting,
  rightSlot,
}: TeamReportFilterPanelProps) {
  const [searchInput, setSearchInput] = useState(initialSearch);

  const debouncedSearch = useDebounce(searchInput);

  useEffect(() => {
    onSearchChange(debouncedSearch);
  }, [debouncedSearch, onSearchChange]);

  const activeFilterCount =
    filters.selectedEmployeeIds.length +
    filters.selectedProjectIds.length +
    filters.selectedPmIds.length +
    filters.selectedFormats.length +
    Object.values(filters.weekRanges).filter(isRangeFilterActive).length +
    (isRangeFilterActive(filters.totalRange) ? 1 : 0) +
    (isRangeFilterActive(filters.employedTimeRange) ? 1 : 0) +
    (isRangeFilterActive(filters.ptoHoursRange) ? 1 : 0);

  function handleReset() {
    onFiltersChange(DEFAULT_TEAM_REPORT_FILTERS);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <BaseFilterPanel
            activeCount={activeFilterCount}
            onReset={handleReset}
            content={
              <FilterPopoverContent
                employees={employees}
                weeks={weeks}
                filters={filters}
                onFiltersChange={onFiltersChange}
              />
            }
          />

          {hasSorting && (
            <button
              onClick={onResetSorting}
              className="border-border bg-background hover:bg-muted relative flex h-10 w-10 shrink-0 items-center justify-center rounded-md border transition-colors"
              title="Reset sorting"
            >
              <ArrowUpDown className="text-foreground size-3.5 shrink-0" />
              <X className="bg-background text-muted-foreground absolute top-0.5 right-0.5 size-3 shrink-0 rounded-full" />
            </button>
          )}

          <FilterSearchInput value={searchInput} onChange={setSearchInput} />
        </div>

        {rightSlot && <div className="w-full shrink-0 sm:w-auto">{rightSlot}</div>}
      </div>

      <FilterChips filters={filters} weeks={weeks} onFiltersChange={onFiltersChange} />
    </div>
  );
}
