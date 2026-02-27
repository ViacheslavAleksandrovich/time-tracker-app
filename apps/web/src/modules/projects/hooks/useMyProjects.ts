import { useQuery } from '@tanstack/react-query';

import { projectsApi } from '../api/projects.api';
import { projectQueryKeys } from './query-keys';

export const useMyProjects = () => {
  return useQuery({
    queryKey: projectQueryKeys.my(),
    queryFn: projectsApi.getMyProjects,
    select: data => data.data,
  });
};
