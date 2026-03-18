import { useState } from 'react';

import { Separator } from '@components/ui';

import { cn } from '@lib/utils';

import { TeamReportCards } from '@/modules/dashboard/components/TeamReportCards';
import { TeamReportFilterPanel } from '@/modules/dashboard/components/TeamReportFilterPanel';
import { TeamReportTable } from '@/modules/dashboard/components/TeamReportTable';
import { TeamReportTableSkeleton } from '@/modules/dashboard/components/TeamReportTableSkeleton';
import { useManagerTeamReport } from '@/modules/dashboard/hooks/useManagerTeamReport';
import {
  DEFAULT_TEAM_REPORT_FILTERS,
  type TeamReportFilters,
} from '@/modules/dashboard/types/team-report.types';
import { EmptyState } from '@/shared/components/empty-state';
import { ErrorState } from '@/shared/components/error-state';
import { useIsMobile } from '@/shared/hooks/use-mobile';

const PAGE_TITLE = 'Employee time tracking';
const PAGE_SUBTITLE =
  'Here you can view the hours worked by employees and quickly filter the data by the necessary criteria.';
const EMPTY_MESSAGE = 'No time logs found for this period.';
const ERROR_MESSAGE = 'Failed to load time tracking data. Please try again.';

const now = new Date();
const CURRENT_YEAR = now.getFullYear();
const CURRENT_MONTH = now.getMonth() + 1;

export function ManagerTimeTrackingPage() {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<TeamReportFilters>(DEFAULT_TEAM_REPORT_FILTERS);
  const isMobile = useIsMobile();

  const { data, isLoading, isError, refetch } = useManagerTeamReport({
    year: CURRENT_YEAR,
    month: CURRENT_MONTH,
    search: search.trim() || undefined,
  });

  const allEmployees = data?.employees ?? [];
  const weeks = data?.weeks ?? [];

  const employees = allEmployees
    .filter(e => {
      if (filters.selectedEmployeeIds.length > 0 && !filters.selectedEmployeeIds.includes(e.userId))
        return false;
      if (filters.selectedFormats.length > 0 && !filters.selectedFormats.includes(e.workFormat))
        return false;
      return true;
    })
    .map(e => {
      if (filters.selectedProjectIds.length === 0 && filters.selectedPmIds.length === 0) return e;
      const filteredProjects = e.projects.filter(proj => {
        if (
          filters.selectedProjectIds.length > 0 &&
          !filters.selectedProjectIds.includes(proj.projectId)
        )
          return false;
        if (
          filters.selectedPmIds.length > 0 &&
          (!proj.pm || !filters.selectedPmIds.includes(proj.pm.id))
        )
          return false;
        return true;
      });
      return { ...e, projects: filteredProjects };
    })
    .filter(e => e.projects.length > 0);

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
        filters={filters}
        onFiltersChange={setFilters}
        searchValue={search}
        onSearchChange={setSearch}
      />

      <div
        className={cn(
          'flex min-h-0 flex-1 flex-col rounded-lg border border-[#E0E1E2] bg-white shadow-sm',
          isMobile ? 'overflow-y-auto' : 'overflow-hidden'
        )}
      >
        {isLoading && <TeamReportTableSkeleton />}

        {isError && !isLoading && <ErrorState message={ERROR_MESSAGE} onRetry={() => refetch()} />}

        {!isLoading && !isError && employees.length === 0 && <EmptyState message={EMPTY_MESSAGE} />}

        {!isLoading &&
          !isError &&
          employees.length > 0 &&
          (isMobile ? (
            <TeamReportCards employees={employees} weeks={weeks} />
          ) : (
            <TeamReportTable employees={employees} weeks={weeks} />
          ))}
      </div>
    </div>
  );
}
