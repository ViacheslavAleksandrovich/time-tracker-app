import type { TeamReportFilters } from '@/modules/dashboard/types/team-report.types';

export type StaticColumn =
  | 'employee'
  | 'projects'
  | 'total'
  | 'employedTime'
  | 'ptoHours'
  | 'pm'
  | 'format';

export type WeekColumn = `week_${number}`;
export type FilterableColumn = StaticColumn | WeekColumn;

export type ListFilterKey = keyof Pick<
  TeamReportFilters,
  'selectedEmployeeIds' | 'selectedProjectIds' | 'selectedPmIds' | 'selectedFormats'
>;

export interface FilterProject {
  id: string;
  name: string;
  emoji: string | null;
  avatarUrl: string | null;
  color: string;
}

export interface ChipConfig {
  key: ListFilterKey;
  label: string;
  icon: React.ReactNode;
}
