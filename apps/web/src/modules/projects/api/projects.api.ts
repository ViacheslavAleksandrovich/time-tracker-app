import { privateApiClient } from '@/shared/api';
import { apiEndpoints } from '@/shared/constants/api';

import type { MyProjectsResponse, ProjectDetailsResponse } from '../types/projects.types';

export const projectsApi = {
  async getMyProjects(): Promise<MyProjectsResponse> {
    const { data } = await privateApiClient.get<MyProjectsResponse>(apiEndpoints.projects.my);
    return data;
  },

  async getProjectById(id: string): Promise<ProjectDetailsResponse> {
    const { data } = await privateApiClient.get<ProjectDetailsResponse>(
      apiEndpoints.projects.details(id)
    );
    return data;
  },
};
