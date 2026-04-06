import { useMemo, useTransition } from 'react';

import {
  type SortingState,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';

import { TableBody, TableHead, TableHeader, TableRow } from '@ui/table';

import { cn } from '@lib/utils';

import { SortIcon } from '@/modules/dashboard/components/team-report-table/TableSortIcon';
import { TeamReportTableRow } from '@/modules/dashboard/components/team-report-table/TeamReportTableRow';
import {
  EMPLOYEE_LEVEL_SORT_IDS,
  buildColumns,
  flattenRows,
} from '@/modules/dashboard/components/team-report-table/flat-row.types';
import { HEADER_ICONS } from '@/modules/dashboard/constants/team-report.constants';
import type { EmployeeRow, WeekInfo } from '@/modules/dashboard/types/team-report.types';

interface TeamReportTableProps {
  employees: EmployeeRow[];
  weeks: WeekInfo[];
  totalMonthWorkingHours: number;
  isPending?: boolean;
  sorting: SortingState;
  onSortingChange: (updater: SortingState | ((prev: SortingState) => SortingState)) => void;
}

export function TeamReportTable({
  employees,
  weeks,
  totalMonthWorkingHours,
  isPending: isFilterPending = false,
  sorting,
  onSortingChange,
}: TeamReportTableProps) {
  const [isSortPending, startTransition] = useTransition();
  const isPending = isFilterPending || isSortPending;

  const handleSortingChange: typeof onSortingChange = updater => {
    startTransition(() => {
      onSortingChange(updater);
    });
  };

  const columns = useMemo(() => buildColumns(weeks), [weeks]);
  const data = useMemo(
    () => flattenRows(employees, weeks, totalMonthWorkingHours),
    [employees, weeks, totalMonthWorkingHours]
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: handleSortingChange,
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
    sortedRows.forEach((row, idx) => {
      const uid = row.original.userId;
      const nextUid = idx < sortedRows.length - 1 ? sortedRows[idx + 1].original.userId : null;
      rowMeta.set(idx, {
        isFirst: true,
        rowSpan: 1,
        isLastInGroup: uid !== nextUid,
      });
    });
  }

  return (
    <div className="h-full overflow-auto">
      <table className="font-onest text-foreground w-full caption-bottom border-separate border-spacing-0 text-[14px] leading-[150%] font-medium">
        <TableHeader className="sticky top-0 z-20 [&_tr]:border-b-0">
          <TableRow className="bg-muted hover:bg-muted">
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
                    'border-b border-l border-[#E0E1E2] px-5 py-3',
                    isFirst && 'bg-muted sticky left-0 z-10 min-w-40 rounded-tl-lg border-l-0',
                    isLast && 'rounded-tr-lg border-r',
                    colId === 'projects' &&
                      'bg-muted sticky left-40 z-10 w-41 max-w-41 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.08)]',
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
                      'font-exo2 text-muted-foreground flex items-center gap-2 text-[14px] font-medium whitespace-nowrap',
                      canSort && 'hover:text-foreground cursor-pointer select-none'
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
                          <span className="text-muted-foreground/60">
                            [{weekInfo.workingHours}h]
                          </span>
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

        <TableBody className={cn('transition-opacity duration-150', isPending && 'opacity-50')}>
          {sortedRows.map((row, rowIndex) => {
            const meta = rowMeta.get(rowIndex)!;
            return (
              <TeamReportTableRow
                key={row.id}
                r={row.original}
                isFirst={meta.isFirst}
                rowSpan={meta.rowSpan}
                isLastInGroup={meta.isLastInGroup}
                isLastRow={rowIndex === sortedRows.length - 1}
                weeks={weeks}
                totalMonthWorkingHours={totalMonthWorkingHours}
              />
            );
          })}
        </TableBody>
      </table>
    </div>
  );
}
