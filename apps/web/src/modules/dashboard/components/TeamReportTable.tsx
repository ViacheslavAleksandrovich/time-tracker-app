import { useMemo, useState } from 'react';

import {
  type ColumnDef,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@ui/avatar';
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@ui/table';
import { Tooltip, TooltipContent, TooltipTrigger } from '@ui/tooltip';

import { cn } from '@lib/utils';

import { EmployedTimeProgressBar } from '@/modules/dashboard/components/EmployedTimeProgressBar';
import { ProjectIcon } from '@/modules/dashboard/components/ProjectIcon';
import {
  WORK_FORMAT_LABELS,
  formatHours,
} from '@/modules/dashboard/constants/team-report.constants';
import type { EmployeeRow, PmInfo, WeekInfo } from '@/modules/dashboard/types/team-report.types';
import { getProjectColor } from '@/modules/dashboard/utils/project-colors';
import { getInitials } from '@/shared/utils/format';

interface FlatRow {
  userId: string;
  employeeName: string | null;
  employeeAvatarUrl: string | null;
  workFormat: 'FULL_TIME' | 'PART_TIME';
  totalHours: number;
  ptoHours: number;
  employedTimePercent: number;
  billableHours: number;
  nonBillableHours: number;
  projectCount: number;
  projectId: string;
  projectName: string;
  projectEmoji: string | null;
  projectAvatarUrl: string | null;
  perProjectTotal: number;
  pm: PmInfo | null;
  projIndex: number;
  [weekKey: string]: unknown;
}

const EMPLOYEE_LEVEL_SORT_IDS = new Set([
  'employee',
  'totalHours',
  'employedTimePercent',
  'ptoHours',
  'format',
]);

const HEADER_ICONS: Record<string, React.ReactNode> = {
  employee: (
    <img src="/employee-icon.svg" alt="" aria-hidden="true" className="size-3.5 shrink-0" />
  ),
  projects: (
    <img src="/projects-icon.svg" alt="" aria-hidden="true" className="size-3.5 shrink-0" />
  ),
  perProjectTotal: (
    <img
      src="/per-project-total-icon.svg"
      alt=""
      aria-hidden="true"
      className="size-3.5 shrink-0"
    />
  ),
  totalHours: <img src="/total-icon.svg" alt="" aria-hidden="true" className="size-3.5 shrink-0" />,
  employedTimePercent: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="5.5" stroke="#0A0A0A" strokeWidth="1.2" fill="none" />
      <path d="M7 4V7L9 9" stroke="#0A0A0A" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  ),
  ptoHours: (
    <img src="/pto-hours-icon.svg" alt="" aria-hidden="true" className="size-3.5 shrink-0" />
  ),
  pm: <img src="/pm-icon.svg" alt="" aria-hidden="true" className="size-3.5 shrink-0" />,
  format: <img src="/format-icon.svg" alt="" aria-hidden="true" className="size-3.5 shrink-0" />,
};

function flattenRows(employees: EmployeeRow[], weeks: WeekInfo[]): FlatRow[] {
  const rows: FlatRow[] = [];
  for (const emp of employees) {
    for (let pi = 0; pi < emp.projects.length; pi++) {
      const proj = emp.projects[pi];
      const weekFields: Record<string, number> = {};
      for (const w of weeks) {
        weekFields[`week_${w.index}`] = proj.weekHours[w.index] ?? 0;
      }
      rows.push({
        userId: emp.userId,
        employeeName: emp.name,
        employeeAvatarUrl: emp.avatarUrl,
        workFormat: emp.workFormat,
        totalHours: emp.totalHours,
        ptoHours: emp.ptoHours,
        employedTimePercent: emp.employedTimePercent,
        billableHours: emp.billableHours,
        nonBillableHours: emp.nonBillableHours,
        projectCount: emp.projects.length,
        projectId: proj.projectId,
        projectName: proj.projectName,
        projectEmoji: proj.projectEmoji,
        projectAvatarUrl: proj.projectAvatarUrl,
        perProjectTotal: proj.perProjectTotal,
        pm: proj.pm,
        projIndex: pi,
        ...weekFields,
      });
    }
  }
  return rows;
}

function buildColumns(weeks: WeekInfo[]): ColumnDef<FlatRow>[] {
  return [
    { id: 'employee', accessorKey: 'employeeName', header: 'Employee', sortingFn: 'alphanumeric' },
    { id: 'projects', accessorKey: 'projectName', header: 'Projects', sortingFn: 'alphanumeric' },
    ...weeks.map(
      (week): ColumnDef<FlatRow> => ({
        id: `week_${week.index}`,
        accessorKey: `week_${week.index}`,
        header: `Week ${week.index}`,
        sortingFn: 'basic',
      })
    ),
    {
      id: 'perProjectTotal',
      accessorKey: 'perProjectTotal',
      header: 'Per Project Total',
      sortingFn: 'basic',
    },
    { id: 'totalHours', accessorKey: 'totalHours', header: 'Total', sortingFn: 'basic' },
    {
      id: 'employedTimePercent',
      accessorKey: 'employedTimePercent',
      header: 'Employed Time %',
      sortingFn: 'basic',
    },
    { id: 'ptoHours', accessorKey: 'ptoHours', header: 'PTO Hours', sortingFn: 'basic' },
    { id: 'pm', accessorFn: row => row.pm?.name ?? '', header: 'PM', sortingFn: 'alphanumeric' },
    { id: 'format', accessorKey: 'workFormat', header: 'Format', sortingFn: 'alphanumeric' },
  ];
}

function SortIcon({ sorted, sortIndex }: { sorted: false | 'asc' | 'desc'; sortIndex: number }) {
  if (sorted === 'asc')
    return (
      <span className="flex items-center gap-0.5">
        <ArrowUp className="size-3 shrink-0 text-[#171717]" />
        {sortIndex > 0 && (
          <span className="text-[10px] leading-none font-bold text-[#171717]">{sortIndex + 1}</span>
        )}
      </span>
    );
  if (sorted === 'desc')
    return (
      <span className="flex items-center gap-0.5">
        <ArrowDown className="size-3 shrink-0 text-[#171717]" />
        {sortIndex > 0 && (
          <span className="text-[10px] leading-none font-bold text-[#171717]">{sortIndex + 1}</span>
        )}
      </span>
    );
  return <ArrowUpDown className="size-3 shrink-0 text-[#0A0A0A]/30" />;
}

interface TeamReportTableProps {
  employees: EmployeeRow[];
  weeks: WeekInfo[];
  totalMonthWorkingHours: number;
}

export function TeamReportTable({
  employees,
  weeks,
  totalMonthWorkingHours,
}: TeamReportTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const columns = useMemo(() => buildColumns(weeks), [weeks]);
  const data = useMemo(() => flattenRows(employees, weeks), [employees, weeks]);

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    enableMultiSort: true,
    isMultiSortEvent: () => true,
  });

  const sortedRows = table.getRowModel().rows;

  const isSortedByEmployeeLevel =
    sorting.length === 0 || sorting.every(s => EMPLOYEE_LEVEL_SORT_IDS.has(s.id));

  type RowMeta = { isFirst: boolean; rowSpan: number; isLastInGroup: boolean };
  const rowMeta = new Map<number, RowMeta>();

  if (isSortedByEmployeeLevel) {
    let i = 0;
    while (i < sortedRows.length) {
      const uid = sortedRows[i].original.userId;
      let j = i;
      while (j < sortedRows.length && sortedRows[j].original.userId === uid) j++;
      const span = j - i;
      for (let k = i; k < j; k++) {
        rowMeta.set(k, { isFirst: k === i, rowSpan: span, isLastInGroup: k === j - 1 });
      }
      i = j;
    }
  } else {
    const seenUsers = new Set<string>();
    sortedRows.forEach((row, idx) => {
      const uid = row.original.userId;
      const isFirst = !seenUsers.has(uid);
      if (isFirst) seenUsers.add(uid);
      if (idx > 0 && sortedRows[idx - 1].original.userId !== uid) {
        const prev = rowMeta.get(idx - 1)!;
        rowMeta.set(idx - 1, { ...prev, isLastInGroup: true });
      }
      rowMeta.set(idx, { isFirst, rowSpan: 1, isLastInGroup: false });
    });
    if (sortedRows.length > 0) {
      const last = sortedRows.length - 1;
      rowMeta.set(last, { ...rowMeta.get(last)!, isLastInGroup: true });
    }
  }

  return (
    <div className="h-full overflow-auto">
      <table className="font-onest w-full caption-bottom border-separate border-spacing-0 text-[14px] leading-[150%] font-medium text-[#1F1F1F]">
        <TableHeader className="sticky top-0 z-20 [&_tr]:border-b-0">
          <TableRow className="bg-[#F9FAFB] hover:bg-[#F9FAFB]">
            {table.getFlatHeaders().map(header => {
              const colId = header.column.id;
              const isWeekCol = colId.startsWith('week_');
              const weekInfo = isWeekCol ? weeks.find(w => `week_${w.index}` === colId) : null;
              const sorted = header.column.getIsSorted();
              const canSort = header.column.getCanSort();
              const isFirst = colId === 'employee';
              const isLast = colId === 'format';

              return (
                <TableHead
                  key={header.id}
                  className={cn(
                    'border-y border-l border-[#E0E1E2] px-5 py-3',
                    isFirst && 'sticky left-0 z-10 min-w-40 rounded-tl-lg bg-[#F9FAFB]',
                    isLast && 'rounded-tr-lg border-r',
                    colId === 'projects' &&
                      'sticky left-40 z-10 w-41 max-w-41 bg-[#F9FAFB] shadow-[2px_0_4px_-1px_rgba(0,0,0,0.08)]',
                    isWeekCol && 'min-w-22.5',
                    colId === 'perProjectTotal' && 'min-w-25',
                    colId === 'totalHours' && 'min-w-15',
                    colId === 'employedTimePercent' && 'min-w-40',
                    colId === 'ptoHours' && 'min-w-22.5',
                    colId === 'pm' && 'min-w-40',
                    colId === 'format' && 'min-w-22.5'
                  )}
                >
                  <button
                    className={cn(
                      'font-exo2 flex items-center gap-2 text-[14px] font-medium whitespace-nowrap text-[#6F6F6F]',
                      canSort && 'cursor-pointer select-none hover:text-[#1F1F1F]'
                    )}
                    onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                  >
                    {isWeekCol ? (
                      <span className="size-2 rounded-full bg-[#F97316]" />
                    ) : (
                      HEADER_ICONS[colId]
                    )}
                    {isWeekCol && weekInfo ? (
                      <>
                        <span>Week {weekInfo.index}</span>
                        {weekInfo.workingHours > 0 && (
                          <span className="text-[#0A0A0A]/50">[{weekInfo.workingHours}h]</span>
                        )}
                      </>
                    ) : (
                      <span>{flexRender(header.column.columnDef.header, header.getContext())}</span>
                    )}
                    {canSort && (
                      <SortIcon
                        sorted={sorted}
                        sortIndex={sorting.findIndex(s => s.id === colId)}
                      />
                    )}
                  </button>
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>

        <TableBody>
          {sortedRows.map((row, rowIndex) => {
            const r = row.original;
            const meta = rowMeta.get(rowIndex)!;
            const { isFirst, rowSpan, isLastInGroup } = meta;
            const isLastRow = rowIndex === sortedRows.length - 1;
            const projectColor = getProjectColor(r.projIndex);

            return (
              <TableRow
                key={row.id}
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
                        <AvatarFallback className="text-[10px]">
                          {getInitials(r.employeeName)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="whitespace-nowrap">{r.employeeName ?? '—'}</span>
                    </div>
                  </TableCell>
                )}

                <TableCell className="sticky left-40 w-41 max-w-41 border-b border-l border-[#E0E1E2] bg-white px-5 py-3 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.08)]">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-center gap-2">
                        <ProjectIcon
                          avatarUrl={r.projectAvatarUrl}
                          emoji={r.projectEmoji}
                          color={projectColor}
                        />
                        <span className="truncate">{r.projectName}</span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>{r.projectName}</TooltipContent>
                  </Tooltip>
                </TableCell>

                {weeks.map(week => (
                  <TableCell
                    key={week.index}
                    className="border-b border-l border-[#E0E1E2] px-5 py-3"
                  >
                    <div className="flex items-center gap-2">
                      <ProjectIcon
                        avatarUrl={r.projectAvatarUrl}
                        emoji={r.projectEmoji}
                        color={projectColor}
                      />
                      {formatHours((r[`week_${week.index}`] as number) ?? 0)}
                    </div>
                  </TableCell>
                ))}

                <TableCell className="border-b border-l border-[#E0E1E2] px-5 py-3">
                  <div className="flex items-center gap-2">
                    <ProjectIcon
                      avatarUrl={r.projectAvatarUrl}
                      emoji={r.projectEmoji}
                      color={projectColor}
                    />
                    {formatHours(r.perProjectTotal)}
                  </div>
                </TableCell>

                {isFirst && (
                  <TableCell
                    rowSpan={rowSpan}
                    className="border-b border-l border-[#E0E1E2] px-5 py-3 align-middle"
                  >
                    <span>{r.totalHours}</span>
                  </TableCell>
                )}

                {isFirst && (
                  <TableCell
                    rowSpan={rowSpan}
                    className="min-w-40 border-b border-l border-[#E0E1E2] px-5 py-3 align-middle"
                  >
                    <EmployedTimeProgressBar
                      percent={r.employedTimePercent}
                      billableHours={r.billableHours}
                      nonBillableHours={r.nonBillableHours}
                      totalMonthWorkingHours={totalMonthWorkingHours}
                    />
                  </TableCell>
                )}

                {isFirst && (
                  <TableCell
                    rowSpan={rowSpan}
                    className="border-b border-l border-[#E0E1E2] px-5 py-3 align-middle"
                  >
                    <span>{r.ptoHours}</span>
                  </TableCell>
                )}

                <TableCell className="border-b border-l border-[#E0E1E2] px-5 py-3">
                  <div className="flex items-center gap-2">
                    <ProjectIcon
                      avatarUrl={r.projectAvatarUrl}
                      emoji={r.projectEmoji}
                      color={projectColor}
                    />
                    {r.pm ? (
                      <>
                        <Avatar size="sm">
                          <AvatarImage src={r.pm.avatarUrl ?? undefined} alt={r.pm.name ?? 'PM'} />
                          <AvatarFallback className="text-[10px]">
                            {getInitials(r.pm.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="whitespace-nowrap">{r.pm.name ?? '—'}</span>
                      </>
                    ) : (
                      <span className="text-[#0A0A0A]/40">—</span>
                    )}
                  </div>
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
          })}
        </TableBody>
      </table>
    </div>
  );
}
