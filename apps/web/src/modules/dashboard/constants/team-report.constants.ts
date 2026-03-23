import { COLUMN_ICON } from '@/modules/dashboard/components/team-report-table/header-icons';

export const WORK_FORMAT_LABELS: Record<string, string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
};

export function formatHours(hours: number): string {
  if (hours === 0) return '0';
  return hours.toFixed(2);
}

export function formatHoursWithUnit(hours: number): string {
  if (hours === 0) return '0h';
  return `${hours.toFixed(2)}h`;
}

export const HEADER_ICONS: Record<string, React.ReactNode> = {
  employee: COLUMN_ICON.employee,
  projects: COLUMN_ICON.projects,
  perProjectTotal: COLUMN_ICON.perProjectTotal,
  totalHours: COLUMN_ICON.total,
  employedTimePercent: COLUMN_ICON.employedTime,
  ptoHours: COLUMN_ICON.ptoHours,
  pm: COLUMN_ICON.pm,
  format: COLUMN_ICON.format,
};
