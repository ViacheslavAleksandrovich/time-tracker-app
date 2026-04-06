import { Link } from 'react-router-dom';

import { FolderKanban } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@ui/card';
import { Skeleton } from '@ui/skeleton';

import { ProjectStatusBadge } from '@/shared/components/project-status-badge';
import { appRoutes } from '@/shared/constants/routes';
import type { ProjectCard } from '@/shared/types/project';

interface MyProjectsCardProps {
  projects: ProjectCard[];
  isLoading: boolean;
}

const MAX_VISIBLE = 5;

export function MyProjectsCard({ projects, isLoading }: MyProjectsCardProps) {
  const visible = projects.slice(0, MAX_VISIBLE);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="font-onest text-sm font-semibold">My Projects</CardTitle>
          <Link
            to={appRoutes.projects.list}
            className="text-muted-foreground hover:text-foreground font-onest text-xs transition-colors"
          >
            View all
          </Link>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="divide-y">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3">
                <Skeleton className="size-8 rounded-lg" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-36" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10">
            <FolderKanban className="text-muted-foreground size-8" />
            <p className="text-muted-foreground font-onest text-sm">No projects assigned</p>
          </div>
        ) : (
          <ul className="divide-y">
            {visible.map(project => (
              <li key={project.id}>
                <Link
                  to={appRoutes.projects.details(project.id)}
                  className="hover:bg-muted/50 flex items-center gap-3 px-5 py-3 transition-colors"
                >
                  <ProjectAvatar project={project} />
                  <div className="min-w-0 flex-1">
                    <p className="font-onest truncate text-sm font-medium">{project.name}</p>
                    <p className="text-muted-foreground text-xs">
                      {project.totalHours > 0
                        ? `${project.totalHours.toFixed(1)} h logged`
                        : 'No hours yet'}
                    </p>
                  </div>
                  <ProjectStatusBadge status={project.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function ProjectAvatar({ project }: { project: ProjectCard }) {
  if (project.avatarUrl) {
    return (
      <img
        src={project.avatarUrl}
        alt=""
        loading="lazy"
        className="size-8 shrink-0 rounded-lg object-cover"
      />
    );
  }
  if (project.emoji) {
    return (
      <span className="bg-muted flex size-8 shrink-0 items-center justify-center rounded-lg text-base">
        {project.emoji}
      </span>
    );
  }
  return (
    <span className="bg-muted flex size-8 shrink-0 items-center justify-center rounded-lg">
      <FolderKanban className="text-muted-foreground size-4" />
    </span>
  );
}
