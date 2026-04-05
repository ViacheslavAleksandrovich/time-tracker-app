import { TOOL_NAME_MAP } from '../constants/ai.constants';

export interface PagedResult<T> {
  results: T[];
  totalCount: number;
  limited: boolean;
}

export interface EmployeeSearchResult {
  name: string;
  workFormat: string;
  status: string;
  skills: { name: string; type: string; rating: number }[];
  activeProjects: { name: string; pm: string | null; domain: string | null }[];
  employedTimePercent: number;
  totalHours: number;
  totalMonthWorkingHours: number;
  freeHours: number;
  billablePercent: number;
  nonBillablePercent: number;
  ptoHours: number;
  ptoPercent: number;
  untrackedPercent: number;
  overtimeHours: number;
  overtimePercent: number;
  perProjectHours: { projectName: string; hours: number }[];
}

export interface EmployeeWorkloadResult {
  name: string;
  workFormat: string;
  totalHours: number;
  totalMonthWorkingHours: number;
  employedTimePercent: number;
  freeHours: number;
  billableHours: number;
  billablePercent: number;
  nonBillableHours: number;
  nonBillablePercent: number;
  ptoHours: number;
  ptoPercent: number;
  untrackedPercent: number;
  overtimeHours: number;
  overtimePercent: number;
  projects: { name: string; domain: string | null; pm: string | null; hoursThisMonth: number }[];
}

export interface ProjectTeamResult {
  project: {
    name: string;
    status: string;
    domain: string | null;
    startDate: string | null;
    pm: string | null;
    isBillable: boolean;
  };
  totalMemberCount: number;
  members: {
    name: string;
    position: string;
    workFormat: string;
    perProjectTotalHours: number;
  }[];
}

export type ProjectTeamResponse = ProjectTeamResult | { notFound: true; projectName: string };

export interface ProjectSearchResult {
  name: string;
  status: string;
  domain: string | null;
  startDate: string | null;
  pm: string | null;
  isBillable: boolean;
  memberCount: number;
  totalLoggedHoursThisMonth: number;
  teamWorkloadPercent: number;
}

export interface ScoringWeightModel {
  skillsMatch: number;
  availability: number;
  domainExperience: number;
  riskLevel: number;
}

export interface CriterionScore {
  score: number;
  explanation: string;
}

export interface CandidateScore {
  rank: number;
  name: string;
  totalScore: number;
  workFormat: string;
  tieBreaker?: string;
  criteria: {
    skillsMatch: CriterionScore;
    availability: CriterionScore;
    domainExperience: CriterionScore;
    riskLevel: CriterionScore;
  };
}

export interface ScoringResponse {
  query: string;
  weightModel: ScoringWeightModel;
  candidates: CandidateScore[];
  noResultMessage?: string;
  alternativeCandidates?: CandidateScore[];
}

export type TOOL_NAME_TYPE = (typeof TOOL_NAME_MAP)[keyof typeof TOOL_NAME_MAP];
