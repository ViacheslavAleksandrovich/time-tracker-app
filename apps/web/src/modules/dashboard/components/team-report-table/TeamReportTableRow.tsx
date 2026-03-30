import { memo } from 'react';

import { Avatar, AvatarFallback, AvatarImage } from '@ui/avatar';
import { TableCell, TableRow } from '@ui/table';

import { cn } from '@lib/utils';

import { EmployedTimeProgressBar } from '@/modules/dashboard/components/EmployedTimeProgressBar';
import { ProjectCellContent } from '@/modules/dashboard/components/team-report-table/ProjectCellContent';
import { type FlatRow } from '@/modules/dashboard/components/team-report-table/flat-row.types';
import {
  WORK_FORMAT_LABELS,
  formatHours,
} from '@/modules/dashboard/constants/team-report.constants';
import type { WeekInfo } from '@/modules/dashboard/types/team-report.types';
import { computeEmployedTime } from '@/modules/dashboard/utils/employed-time';
import { getProjectColor } from '@/modules/dashboard/utils/project-colors';
import { getInitials } from '@/shared/utils/format';

export interface TableRowItemProps {
  r: FlatRow;
  isFirst: boolean;
  rowSpan: number;
  isLastInGroup: boolean;
  isLastRow: boolean;
  weeks: WeekInfo[];
  totalMonthWorkingHours: number;
}

export const TeamReportTableRow = memo(function TeamReportTableRow({
  r,
  isFirst,
  rowSpan,
  isLastInGroup,
  isLastRow,
  weeks,
  totalMonthWorkingHours,
}: TableRowItemProps) {
  const projectColor = getProjectColor(r.projIndex);

  return (
    <TableRow
      className={cn(
        'hover:bg-[#FAFAFA]',
        isLastInGroup && !isLastRow && 'border-b-2 border-b-[#D4D4D4]'
      )}
    >
      {isFirst && (
        <TableCell
          rowSpan={rowSpan}
          className="sticky left-0 border-b border-l border-[#E0E1E2] bg-white px-5 py-3 align-middle"
        >
          <div className="flex items-center gap-2">
            <Avatar size="sm">
              <AvatarImage
                src={r.employeeAvatarUrl ?? undefined}
                alt={r.employeeName ?? 'Employee'}
              />
              <AvatarFallback className="text-[10px]">{getInitials(r.employeeName)}</AvatarFallback>
            </Avatar>
            <span className="whitespace-nowrap">{r.employeeName ?? '—'}</span>
          </div>
        </TableCell>
      )}

      <TableCell className="sticky left-40 w-41 max-w-41 border-b border-l border-[#E0E1E2] bg-white px-5 py-3 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.08)]">
        <ProjectCellContent
          projectName={r.projectName}
          projectAvatarUrl={r.projectAvatarUrl}
          projectEmoji={r.projectEmoji}
          projectColor={projectColor}
        >
          <span className="truncate">{r.projectName}</span>
        </ProjectCellContent>
      </TableCell>

      {weeks.map(week => (
        <TableCell key={week.index} className="border-b border-l border-[#E0E1E2] px-5 py-3">
          <ProjectCellContent
            projectName={r.projectName}
            projectAvatarUrl={r.projectAvatarUrl}
            projectEmoji={r.projectEmoji}
            projectColor={projectColor}
          >
            {formatHours((r[`week_${week.index}`] as number) ?? 0)}
          </ProjectCellContent>
        </TableCell>
      ))}

      <TableCell className="border-b border-l border-[#E0E1E2] px-5 py-3">
        <ProjectCellContent
          projectName={r.projectName}
          projectAvatarUrl={r.projectAvatarUrl}
          projectEmoji={r.projectEmoji}
          projectColor={projectColor}
        >
          {formatHours(r.perProjectTotal)}
        </ProjectCellContent>
      </TableCell>

      {isFirst && (
        <TableCell
          rowSpan={rowSpan}
          className="border-b border-l border-[#E0E1E2] px-5 py-3 align-middle"
        >
          <span>
            {formatHours(
              computeEmployedTime(
                r.totalHours,
                r.billableHours,
                r.nonBillableHours,
                totalMonthWorkingHours,
                r.ptoHours
              ).totalDisplayHours
            )}
          </span>
        </TableCell>
      )}

      {isFirst && (
        <TableCell
          rowSpan={rowSpan}
          className="min-w-40 border-b border-l border-[#E0E1E2] px-5 py-3 align-middle"
        >
          <EmployedTimeProgressBar
            totalHours={r.totalHours}
            billableHours={r.billableHours}
            nonBillableHours={r.nonBillableHours}
            ptoHours={r.ptoHours}
            totalMonthWorkingHours={totalMonthWorkingHours}
          />
        </TableCell>
      )}

      {isFirst && (
        <TableCell
          rowSpan={rowSpan}
          className="border-b border-l border-[#E0E1E2] px-5 py-3 align-middle"
        >
          <span>{formatHours(r.ptoHours)}</span>
        </TableCell>
      )}

      <TableCell className="border-b border-l border-[#E0E1E2] px-5 py-3">
        <ProjectCellContent
          projectName={r.projectName}
          projectAvatarUrl={r.projectAvatarUrl}
          projectEmoji={r.projectEmoji}
          projectColor={projectColor}
        >
          {r.pm ? (
            <>
              <Avatar size="sm">
                <AvatarImage src={r.pm.avatarUrl ?? undefined} alt={r.pm.name ?? 'PM'} />
                <AvatarFallback className="text-[10px]">{getInitials(r.pm.name)}</AvatarFallback>
              </Avatar>
              <span className="whitespace-nowrap">{r.pm.name ?? '—'}</span>
            </>
          ) : (
            <span className="text-[#0A0A0A]/40">—</span>
          )}
        </ProjectCellContent>
      </TableCell>

      {isFirst && (
        <TableCell
          rowSpan={rowSpan}
          className="border-r border-b border-l border-[#E0E1E2] px-5 py-3 align-middle"
        >
          <span>{WORK_FORMAT_LABELS[r.workFormat] ?? r.workFormat}</span>
        </TableCell>
      )}
    </TableRow>
  );
});
