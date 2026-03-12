import { useQuery } from '@tanstack/react-query';

import { projectsApi } from '../api/projects.api';
import { projectQueryKeys } from './query-keys';

const PROJECTS_STALE_TIME = 5 * 60 * 1000;

export const useMyProjects = () => {
  return useQuery({
    queryKey: projectQueryKeys.my(),
    queryFn: projectsApi.getMyProjects,
    select: data => data.data,
    staleTime: PROJECTS_STALE_TIME,
  });
};
