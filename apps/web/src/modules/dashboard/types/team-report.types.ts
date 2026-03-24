export interface WeekInfo {
  index: number;
  start: string;
  end: string;
  workingHours: number;
}

export interface PmInfo {
  id: string;
  name: string | null;
  avatarUrl: string | null;
}

export interface ProjectRow {
  projectId: string;
  projectName: string;
  projectEmoji: string | null;
  projectAvatarUrl: string | null;
  isBillable: boolean;
  weekHours: Record<number, number>;
  perProjectTotal: number;
  pm: PmInfo | null;
}

export interface EmployeeRow {
  userId: string;
  name: string | null;
  avatarUrl: string | null;
  workFormat: 'FULL_TIME' | 'PART_TIME';
  totalHours: number;
  ptoHours: number;
  billableHours: number;
  nonBillableHours: number;
  projects: ProjectRow[];
}

export interface TeamReportData {
  year: number;
  month: number;
  weeks: WeekInfo[];
  employees: EmployeeRow[];
  totalMonthWorkingHours: number;
}

export interface TeamReportParams {
  year?: number;
  month?: number;
  search?: string;
}

export interface RangeFilter {
  min: number | null;
  max: number | null;
}

export const DEFAULT_RANGE_FILTER: RangeFilter = { min: null, max: null };

export function isRangeFilterActive(range: RangeFilter): boolean {
  return range.min !== null || range.max !== null;
}

export interface TeamReportFilters {
  selectedEmployeeIds: string[];
  selectedProjectIds: string[];
  selectedPmIds: string[];
  selectedFormats: string[];
  weekRanges: Record<number, RangeFilter>;
  totalRange: RangeFilter;
  employedTimeRange: RangeFilter;
  ptoHoursRange: RangeFilter;
}

export const DEFAULT_TEAM_REPORT_FILTERS: TeamReportFilters = {
  selectedEmployeeIds: [],
  selectedProjectIds: [],
  selectedPmIds: [],
  selectedFormats: [],
  weekRanges: {},
  totalRange: DEFAULT_RANGE_FILTER,
  employedTimeRange: DEFAULT_RANGE_FILTER,
  ptoHoursRange: DEFAULT_RANGE_FILTER,
};
