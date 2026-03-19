import { type ColumnDef } from '@tanstack/react-table';

import type { EmployeeRow, PmInfo, WeekInfo } from '@/modules/dashboard/types/team-report.types';

export interface FlatRow {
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

export const EMPLOYEE_LEVEL_SORT_IDS = new Set([
  'employee',
  'totalHours',
  'employedTimePercent',
  'ptoHours',
  'format',
]);

export function flattenRows(
  employees: EmployeeRow[],
  weeks: WeekInfo[],
  totalMonthWorkingHours: number
): FlatRow[] {
  const rows: FlatRow[] = [];
  for (const emp of employees) {
    const employedTimePercent =
      totalMonthWorkingHours > 0 ? Math.round((emp.totalHours / totalMonthWorkingHours) * 100) : 0;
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
        employedTimePercent,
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

export function buildColumns(weeks: WeekInfo[]): ColumnDef<FlatRow>[] {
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
