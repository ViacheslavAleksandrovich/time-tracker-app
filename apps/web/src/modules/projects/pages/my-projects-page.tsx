import { EmptyState } from '@/shared/components/empty-state';
import { ErrorState } from '@/shared/components/error-state';
import { Separator } from '@/shared/components/ui';

import { ProjectCard } from '../components/project-card';
import { ProjectCardSkeletonGrid } from '../components/project-card-skeleton';
import { useMyProjects } from '../hooks/useMyProjects';

const EMPTY_PROJECTS_MESSAGE = "You don't have any projects yet.";
const ERROR_PROJECTS_MESSAGE = 'Failed to load projects. Please try again.';
const RETRY_LABEL = 'Refresh';
const PAGE_TITLE = 'My Projects';

export function MyProjectsPage() {
  const { data: projects, isLoading, isError, refetch } = useMyProjects();

  return (
    <div className="p-6 md:p-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-6 text-2xl font-bold">{PAGE_TITLE}</h1>
        <Separator className="mb-6" />
        {isLoading && <ProjectCardSkeletonGrid />}

        {isError && (
          <ErrorState message={ERROR_PROJECTS_MESSAGE} onRetry={refetch} retryLabel={RETRY_LABEL} />
        )}

        {!isLoading && !isError && projects?.length === 0 && (
          <EmptyState message={EMPTY_PROJECTS_MESSAGE} />
        )}

        {!isLoading && !isError && projects && projects.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map(project => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
