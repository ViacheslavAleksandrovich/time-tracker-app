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
  employedTimePercent: number;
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

export interface TeamReportFilters {
  selectedEmployeeIds: string[];
  selectedProjectIds: string[];
  selectedPmIds: string[];
  selectedFormats: string[];
}

export const DEFAULT_TEAM_REPORT_FILTERS: TeamReportFilters = {
  selectedEmployeeIds: [],
  selectedProjectIds: [],
  selectedPmIds: [],
  selectedFormats: [],
};
