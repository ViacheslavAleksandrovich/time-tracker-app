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

export interface CandidateProject {
  name: string;
  domain: string | null;
}

export interface CandidateEmployedTime {
  total: number;
  format: string;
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
  matchedSkills?: string[];
  missingSkills?: string[];
  activeProjects?: CandidateProject[];
  employedTime?: CandidateEmployedTime;
}

export type RiskLevel = 'low' | 'medium' | 'high';

export interface ScoringResponse {
  query: string;
  weightModel: ScoringWeightModel;
  candidates: CandidateScore[];
  noResultMessage?: string;
  alternativeCandidates?: CandidateScore[];
}
