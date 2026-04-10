import { useState } from 'react';

import { ChevronDown, ChevronUp } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@ui/avatar';

import { cn } from '@lib/utils';

import { EmployedTimeProgressBar } from '@/modules/dashboard/components/EmployedTimeProgressBar';
import { ProjectIcon } from '@/modules/dashboard/components/ProjectIcon';
import {
  WORK_FORMAT_LABELS,
  formatHoursWithUnit,
} from '@/modules/dashboard/constants/team-report.constants';
import type { EmployeeRow, WeekInfo } from '@/modules/dashboard/types/team-report.types';
import { getProjectColor } from '@/modules/dashboard/utils/project-colors';
import { getInitials } from '@/shared/utils/format';

interface BaseReportProps {
  weeks: WeekInfo[];
  totalMonthWorkingHours: number;
  isPending?: boolean;
}

interface TeamReportCardsProps extends BaseReportProps {
  employees: EmployeeRow[];
}

interface EmployeeCardProps extends BaseReportProps {
  employee: EmployeeRow;
}

function EmployeeCard({ employee, weeks, totalMonthWorkingHours }: EmployeeCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-card rounded-xl border shadow-sm">
      <div className="flex items-center gap-3 p-4">
        <Avatar size="lg">
          <AvatarImage src={employee.avatarUrl ?? undefined} alt={employee.name ?? 'Employee'} />
          <AvatarFallback className="text-[11px]">{getInitials(employee.name)}</AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <p className="text-foreground truncate text-[15px] font-semibold">
            {employee.name ?? '—'}
          </p>
        </div>

        <button
          onClick={() => setExpanded(v => !v)}
          className="text-muted-foreground hover:text-foreground hover:bg-muted ml-auto flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors"
          aria-label={expanded ? 'Collapse' : 'Expand'}
        >
          {expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
        </button>
      </div>

      <div className="grid grid-cols-4 divide-x border-t">
        <div className="flex flex-col items-center gap-0.5 px-2 py-3">
          <span className="text-muted-foreground text-[11px]">Total</span>
          <span className="text-foreground text-[14px] font-semibold">
            {formatHoursWithUnit(employee.totalHours)}
          </span>
        </div>
        <div className="flex flex-col items-center gap-0.5 px-2 py-3">
          <span className="text-muted-foreground text-[11px]">PTO</span>
          <span className="text-foreground text-[14px] font-semibold">
            {formatHoursWithUnit(employee.ptoHours)}
          </span>
        </div>
        <div className="flex flex-col items-center gap-1 px-2 py-3">
          <span className="text-muted-foreground text-[11px]">Employed</span>
          <EmployedTimeProgressBar
            totalHours={employee.totalHours}
            billableHours={employee.billableHours}
            nonBillableHours={employee.nonBillableHours}
            ptoHours={employee.ptoHours}
            totalMonthWorkingHours={totalMonthWorkingHours}
          />
        </div>
        <div className="flex flex-col items-center gap-0.5 px-2 py-3">
          <span className="text-muted-foreground text-[11px]">Format</span>
          <span className="text-foreground text-[11px] font-medium">
            {WORK_FORMAT_LABELS[employee.workFormat] ?? employee.workFormat}
          </span>
        </div>
      </div>

      {expanded && (
        <div className="divide-y border-t">
          {employee.projects.map((project, projIndex) => {
            const projectColor = getProjectColor(projIndex);
            return (
              <div key={project.projectId} className="p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <ProjectIcon
                      avatarUrl={project.projectAvatarUrl}
                      emoji={project.projectEmoji}
                      color={projectColor}
                    />
                    <span className="text-foreground truncate text-[13px] font-medium">
                      {project.projectName}
                    </span>
                  </div>
                  {project.pm && (
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="text-muted-foreground text-[11px]">PM:</span>
                      <Avatar size="sm">
                        <AvatarImage
                          src={project.pm.avatarUrl ?? undefined}
                          alt={project.pm.name ?? 'PM'}
                        />
                        <AvatarFallback className="text-[9px]">
                          {getInitials(project.pm.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-muted-foreground text-[12px]">{project.pm.name}</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {weeks.map(week => (
                    <div
                      key={week.index}
                      className="bg-muted flex flex-col items-center gap-0.5 rounded-lg px-1.5 py-2"
                    >
                      <span className="text-muted-foreground text-[10px]">W{week.index}</span>
                      <span className="text-foreground text-[12px] font-medium">
                        {formatHoursWithUnit(project.weekHours[week.index] ?? 0)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-2 flex items-center justify-end gap-1.5">
                  <span className="text-muted-foreground text-[12px]">Project total:</span>
                  <span className="text-foreground text-[13px] font-semibold">
                    {formatHoursWithUnit(project.perProjectTotal)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function TeamReportCards({
  employees,
  weeks,
  totalMonthWorkingHours,
  isPending = false,
}: TeamReportCardsProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-3 p-4 transition-opacity duration-150 md:grid-cols-2',
        isPending && 'opacity-50'
      )}
    >
      {employees.map(employee => (
        <EmployeeCard
          key={employee.userId}
          employee={employee}
          weeks={weeks}
          totalMonthWorkingHours={totalMonthWorkingHours}
        />
      ))}
    </div>
  );
}
