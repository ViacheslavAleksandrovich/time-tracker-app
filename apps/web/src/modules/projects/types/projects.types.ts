import type { ProjectCard, ProjectDetails } from '@/shared/types/project';

export interface MyProjectsResponse {
  success: boolean;
  data: ProjectCard[];
}

export interface ProjectDetailsResponse {
  success: boolean;
  data: ProjectDetails;
}
