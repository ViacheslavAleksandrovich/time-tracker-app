import { useEffect, useState } from 'react';

import { ArrowUpDown, Filter, X } from 'lucide-react';

import { Popover, PopoverContent, PopoverTrigger } from '@ui/popover';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@ui/sheet';

import { cn } from '@lib/utils';

import type {
  EmployeeRow,
  TeamReportFilters,
  WeekInfo,
} from '@/modules/dashboard/types/team-report.types';
import { isRangeFilterActive } from '@/modules/dashboard/types/team-report.types';
import { useIsMobile } from '@/shared/hooks/use-mobile';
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
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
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

  const filterTrigger = (
    <button
      className={cn(
        'flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E2E2E2] bg-white transition-colors hover:bg-[#F9FAFB]',
        activeFilterCount > 0 && 'bg-[#F9FAFB]'
      )}
    >
      <Filter
        className={cn(
          'size-4 shrink-0 transition-colors',
          activeFilterCount > 0 ? 'text-[#6F6F6F]' : 'text-black'
        )}
      />
    </button>
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {isMobile ? (
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>{filterTrigger}</SheetTrigger>
              <SheetContent
                side="bottom"
                showCloseButton={false}
                className="flex max-h-[85dvh] flex-col gap-0 rounded-t-2xl p-0"
              >
                <SheetTitle className="font-onest border-b border-[#E2E2E2] px-4 py-3.5 text-[15px] font-semibold text-[#1F1F1F]">
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1F1F1F] px-1.5 text-[11px] font-medium text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </SheetTitle>
                <div className="min-h-0 flex-1 overflow-hidden">
                  <FilterPopoverContent
                    employees={employees}
                    weeks={weeks}
                    filters={filters}
                    onFiltersChange={onFiltersChange}
                    isMobile
                  />
                </div>
                <div className="border-t border-[#E2E2E2] px-4 py-3">
                  <button
                    onClick={() => setOpen(false)}
                    className="font-onest w-full rounded-lg bg-[#1F1F1F] py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#333]"
                  >
                    Apply
                  </button>
                </div>
              </SheetContent>
            </Sheet>
          ) : (
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>{filterTrigger}</PopoverTrigger>
              <PopoverContent
                align="start"
                sideOffset={6}
                className="w-[min(480px,calc(100vw-32px))] overflow-hidden rounded-[12px] border border-[#E2E2E2] p-0 shadow-lg"
              >
                <FilterPopoverContent
                  employees={employees}
                  weeks={weeks}
                  filters={filters}
                  onFiltersChange={onFiltersChange}
                />
              </PopoverContent>
            </Popover>
          )}

          {hasSorting && (
            <button
              onClick={onResetSorting}
              className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E2E2E2] bg-white transition-colors hover:bg-[#F9FAFB]"
              title="Reset sorting"
            >
              <ArrowUpDown className="size-3.5 shrink-0 text-[#1F1F1F]" />
              <X className="absolute top-0.5 right-0.5 size-3 shrink-0 rounded-full bg-white text-[#6F6F6F]" />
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
