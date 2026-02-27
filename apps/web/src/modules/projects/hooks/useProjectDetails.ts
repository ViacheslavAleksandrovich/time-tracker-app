import { useQuery } from '@tanstack/react-query';

import { projectsApi } from '../api/projects.api';
import { projectQueryKeys } from './query-keys';

export const useProjectDetails = (id: string) => {
  return useQuery({
    queryKey: projectQueryKeys.details(id),
    queryFn: () => projectsApi.getProjectById(id),
    select: data => data.data,
    enabled: !!id,
  });
};
