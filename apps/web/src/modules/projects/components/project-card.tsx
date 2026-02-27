import { useNavigate } from 'react-router-dom';

import { Clock } from 'lucide-react';

import { Card, CardContent } from '@ui/card';
import { Separator } from '@ui/separator';

import { AvatarStack } from '@/shared/components/avatar-stack';
import { ProjectStatusBadge } from '@/shared/components/project-status-badge';
import { appRoutes } from '@/shared/constants/routes';
import type { ProjectCard as ProjectCardType } from '@/shared/types/project';

interface ProjectCardProps {
  project: ProjectCardType;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(appRoutes.projects.details(project.id));
  };

  return (
    <Card
      className="cursor-pointer transition-shadow hover:shadow-md"
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      <CardContent className="flex flex-col gap-3 pt-4">
        <div className="flex items-center gap-3">
          {project.avatarUrl ? (
            <img
              src={project.avatarUrl}
              alt={project.name}
              className="size-10 shrink-0 rounded-lg object-cover"
            />
          ) : (
            <div className="bg-muted flex size-10 shrink-0 items-center justify-center rounded-lg text-lg">
              {project.emoji ?? '📁'}
            </div>
          )}
          <div className="min-w-0">
            <h3 className="truncate leading-tight font-semibold">{project.name}</h3>
            <ProjectStatusBadge status={project.status} className="mt-1" />
          </div>
        </div>

        <Separator />

        <div className="flex items-center justify-between">
          <AvatarStack items={project.members} />
          <div className="text-muted-foreground flex items-center gap-1 text-sm">
            <Clock className="size-4" />
            <span>{project.totalHours}h</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
