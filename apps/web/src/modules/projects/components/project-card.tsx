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
      className="cursor-pointer gap-0 rounded-xl py-0 transition-shadow hover:shadow-md"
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
      <CardContent className="flex h-full flex-col gap-5 px-5 py-4">
        <div className="flex items-center gap-3">
          {project.avatarUrl ? (
            <img
              src={project.avatarUrl}
              alt={project.name}
              loading="lazy"
              className="size-10 shrink-0 rounded-lg object-cover"
            />
          ) : (
            <div className="bg-muted flex size-10 shrink-0 items-center justify-center rounded-lg text-lg">
              {project.emoji ?? '📁'}
            </div>
          )}
          <div className="min-w-0">
            <h3 className="font-exo2 truncate text-[18px] leading-none font-semibold">
              {project.name}
            </h3>
            <ProjectStatusBadge status={project.status} className="mt-1" />
          </div>
        </div>

        <Separator />

        <div className="flex items-center justify-between">
          <AvatarStack items={project.members} />
          <div className="text-muted-foreground flex items-center gap-1">
            <span className="font-onest text-right text-sm leading-[150%] font-medium">
              {project.totalHours}h
            </span>
            <Clock className="size-4" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
