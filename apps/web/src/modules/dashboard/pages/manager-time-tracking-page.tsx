import { useCallback, useEffect, useMemo, useState, useTransition } from 'react';

import { toast } from 'sonner';

import { Separator } from '@components/ui';

import { cn } from '@lib/utils';

import { MonthSwitcher } from '@/modules/dashboard/components/MonthSwitcher';
import { TeamReportCards } from '@/modules/dashboard/components/TeamReportCards';
import { TeamReportFilterPanel } from '@/modules/dashboard/components/TeamReportFilterPanel';
import { TeamReportTable } from '@/modules/dashboard/components/TeamReportTable';
import { TeamReportTableSkeleton } from '@/modules/dashboard/components/TeamReportTableSkeleton';
import { useManagerTeamReport } from '@/modules/dashboard/hooks/useManagerTeamReport';
import { useTeamReportUrlState } from '@/modules/dashboard/hooks/useTeamReportUrlState';
import { isRangeFilterActive } from '@/modules/dashboard/types/team-report.types';
import { EmptyState } from '@/shared/components/empty-state';
import { ErrorState } from '@/shared/components/error-state';
import { useIsMobile } from '@/shared/hooks/use-mobile';

const PAGE_TITLE = 'Employee time tracking';
const PAGE_SUBTITLE =
  'Here you can view the hours worked by employees and quickly filter the data by the necessary criteria.';
const EMPTY_MESSAGE = 'No time logs found for this period.';
const EMPTY_SEARCH_MESSAGE = 'No data found for your query.';
const EMPTY_FILTERS_MESSAGE = 'No data for the selected filters.';
const ERROR_MESSAGE = 'Failed to load time tracking data. Please try again.';

function inRange(value: number, min: number | null, max: number | null): boolean {
  if (min !== null && value < min) return false;
  if (max !== null && value > max) return false;
  return true;
}

export function ManagerTimeTrackingPage() {
  const { search, filters, sorting, setSearch, setFilters, setSorting } = useTeamReportUrlState();
  const [isFilterPending, startFilterTransition] = useTransition();
  const [isSearchPending, startSearchTransition] = useTransition();
  const isMobile = useIsMobile();

  const now = new Date();
  const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const [year, setYear] = useState(() => prevMonth.getFullYear());
  const [month, setMonth] = useState(() => prevMonth.getMonth() + 1);

  function handleMonthChange(newYear: number, newMonth: number) {
    setYear(newYear);
    setMonth(newMonth);
  }

  const { data, isLoading, isFetching, isError, refetch } = useManagerTeamReport({
    year,
    month,
    search: search.trim() || undefined,
  });

  useEffect(() => {
    if (isError) {
      toast.error(ERROR_MESSAGE);
    }
  }, [isError]);

  const rawEmployees = data?.employees;
  const allEmployees = useMemo(() => rawEmployees ?? [], [rawEmployees]);
  const weeks = useMemo(() => data?.weeks ?? [], [data?.weeks]);
  const totalMonthWorkingHours = data?.totalMonthWorkingHours ?? 0;

  const selectedEmployeeSet = useMemo(
    () => new Set(filters.selectedEmployeeIds),
    [filters.selectedEmployeeIds]
  );
  const selectedProjectSet = useMemo(
    () => new Set(filters.selectedProjectIds),
    [filters.selectedProjectIds]
  );
  const selectedPmSet = useMemo(() => new Set(filters.selectedPmIds), [filters.selectedPmIds]);
  const selectedFormatSet = useMemo(
    () => new Set(filters.selectedFormats),
    [filters.selectedFormats]
  );

  const employees = useMemo(() => {
    const hasWeekRanges = Object.keys(filters.weekRanges).length > 0;
    const hasProjectOrPmFilter = selectedProjectSet.size > 0 || selectedPmSet.size > 0;

    return allEmployees
      .filter(e => {
        if (selectedEmployeeSet.size > 0 && !selectedEmployeeSet.has(e.userId)) return false;
        if (selectedFormatSet.size > 0 && !selectedFormatSet.has(e.workFormat)) return false;
        return true;
      })
      .map(e => {
        let projects = e.projects;

        if (hasProjectOrPmFilter) {
          projects = projects.filter(proj => {
            if (selectedProjectSet.size > 0 && !selectedProjectSet.has(proj.projectId))
              return false;
            if (selectedPmSet.size > 0 && (!proj.pm || !selectedPmSet.has(proj.pm.id)))
              return false;
            return true;
          });
        }

        if (hasWeekRanges) {
          projects = projects.filter(proj => {
            for (const [weekIndexStr, weekRange] of Object.entries(filters.weekRanges)) {
              if (!isRangeFilterActive(weekRange)) continue;
              const weekIndex = parseInt(weekIndexStr, 10);
              const projectWeekHours = proj.weekHours[weekIndex] ?? 0;
              if (!inRange(projectWeekHours, weekRange.min, weekRange.max)) return false;
            }
            return true;
          });
        }

        return { ...e, projects };
      })
      .filter(e => {
        if (e.projects.length === 0) return false;

        const displayedTotal = e.projects.reduce((sum, p) => sum + p.perProjectTotal, 0);

        if (isRangeFilterActive(filters.totalRange)) {
          if (!inRange(displayedTotal, filters.totalRange.min, filters.totalRange.max))
            return false;
        }
        if (isRangeFilterActive(filters.employedTimeRange)) {
          const pct =
            totalMonthWorkingHours > 0
              ? Math.round((displayedTotal / totalMonthWorkingHours) * 100)
              : 0;
          if (!inRange(pct, filters.employedTimeRange.min, filters.employedTimeRange.max))
            return false;
        }
        if (isRangeFilterActive(filters.ptoHoursRange)) {
          if (!inRange(e.ptoHours, filters.ptoHoursRange.min, filters.ptoHoursRange.max))
            return false;
        }

        return true;
      });
  }, [
    allEmployees,
    selectedEmployeeSet,
    selectedProjectSet,
    selectedPmSet,
    selectedFormatSet,
    filters.totalRange,
    filters.employedTimeRange,
    filters.ptoHoursRange,
    filters.weekRanges,
    totalMonthWorkingHours,
  ]);

  const handleFiltersChange = useCallback(
    (next: Parameters<typeof setFilters>[0]) => {
      startFilterTransition(() => setFilters(next));
    },
    [setFilters, startFilterTransition]
  );

  const handleResetSorting = useCallback(() => {
    setSorting([]);
  }, [setSorting]);

  const handleSearchChange = useCallback(
    (value: string) => {
      startSearchTransition(() => setSearch(value));
    },
    [setSearch, startSearchTransition]
  );

  const isPanelFiltersActive =
    filters.selectedEmployeeIds.length > 0 ||
    filters.selectedProjectIds.length > 0 ||
    filters.selectedPmIds.length > 0 ||
    filters.selectedFormats.length > 0 ||
    isRangeFilterActive(filters.totalRange) ||
    isRangeFilterActive(filters.employedTimeRange) ||
    isRangeFilterActive(filters.ptoHoursRange) ||
    Object.values(filters.weekRanges).some(isRangeFilterActive);

  const isSearchActive = search.trim().length > 0;

  function getEmptyMessage(): string {
    if (isPanelFiltersActive) return EMPTY_FILTERS_MESSAGE;
    if (isSearchActive) return EMPTY_SEARCH_MESSAGE;
    return EMPTY_MESSAGE;
  }

  return (
    <div className="flex h-full flex-col gap-4 p-4 md:gap-4 md:p-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-exo2 text-[18px] leading-5.5 font-bold text-[#1F1F1F]">{PAGE_TITLE}</h1>
        <p className="font-onest text-[14px] leading-4.5 font-normal text-[#6F6F6F]">
          {PAGE_SUBTITLE}
        </p>
      </div>
      <Separator />
      <TeamReportFilterPanel
        employees={allEmployees}
        weeks={weeks}
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onSearchChange={handleSearchChange}
        initialSearch={search}
        hasSorting={sorting.length > 0}
        onResetSorting={handleResetSorting}
        rightSlot={<MonthSwitcher year={year} month={month} onChange={handleMonthChange} />}
      />

      <div
        className={cn(
          'relative flex min-h-0 flex-1 flex-col rounded-lg border border-[#E0E1E2] bg-white shadow-sm',
          isMobile ? 'overflow-y-auto' : 'overflow-hidden'
        )}
      >
        {(isLoading ||
          ((isSearchPending || isFilterPending || isFetching) && employees.length === 0)) && (
          <TeamReportTableSkeleton />
        )}

        {isFetching && !isLoading && employees.length > 0 && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-white/60 backdrop-blur-[1px]">
            <div className="size-8 animate-spin rounded-full border-2 border-[#E0E1E2] border-t-[#4E916B]" />
          </div>
        )}

        {isError && !isLoading && !isFetching && !data && (
          <ErrorState
            message={ERROR_MESSAGE}
            onRetry={() => refetch()}
            className="animate-in fade-in-0 duration-200"
          />
        )}

        {!isLoading &&
          !isSearchPending &&
          !isFilterPending &&
          !isFetching &&
          (!isError || data) &&
          employees.length === 0 && (
            <EmptyState message={getEmptyMessage()} className="animate-in fade-in-0 duration-200" />
          )}

        {!isLoading && (!isError || data) && employees.length > 0 && (
          <div className="animate-in fade-in-0 flex min-h-0 flex-1 flex-col duration-200">
            {isMobile ? (
              <TeamReportCards
                employees={employees}
                weeks={weeks}
                totalMonthWorkingHours={totalMonthWorkingHours}
                isPending={isFilterPending || isSearchPending}
              />
            ) : (
              <TeamReportTable
                employees={employees}
                weeks={weeks}
                totalMonthWorkingHours={totalMonthWorkingHours}
                isPending={isFilterPending || isSearchPending}
                sorting={sorting}
                onSortingChange={setSorting}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
