import { TOOL_NAME_MAP } from '../constants/ai.constants';

export interface EmployeeSkillResult {
  id: string;
  name: string;
  workFormat: string;
  status: string;
  skills: { name: string; type: string; rating: number }[];
  activeProjects: { name: string; pm: string | null; domain: string | null }[];
}

export interface EmployeeWorkloadResult {
  id: string;
  name: string;
  workFormat: string;
  totalHours: number;
  totalMonthWorkingHours: number;
  employedTimePercent: number;
  billableHours: number;
  billablePercent: number;
  nonBillableHours: number;
  nonBillablePercent: number;
  ptoHours: number;
  overtimeHours: number;
  overtimePercent: number;
  projects: { name: string; domain: string | null; pm: string | null; hoursThisMonth: number }[];
}

export interface ProjectTeamResult {
  project: {
    id: string;
    name: string;
    status: string;
    domain: string | null;
    startDate: string | null;
    pm: string | null;
    isBillable: boolean;
  };
  members: {
    name: string;
    position: string;
    workFormat: string;
    perProjectTotalHours: number;
  }[];
}

export type ProjectTeamResponse = ProjectTeamResult | { notFound: true; projectName: string };

export interface ProjectSearchResult {
  id: string;
  name: string;
  status: string;
  domain: string | null;
  startDate: string | null;
  pm: string | null;
  isBillable: boolean;
  memberCount: number;
  totalLoggedHoursThisMonth: number;
}

export type TOOL_NAME_TYPE = (typeof TOOL_NAME_MAP)[keyof typeof TOOL_NAME_MAP];
