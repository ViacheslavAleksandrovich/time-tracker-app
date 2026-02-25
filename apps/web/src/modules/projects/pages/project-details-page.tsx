import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Monitor } from 'lucide-react';
import { Button } from '@ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@ui/avatar';
import { ProjectStatusBadge } from '@/shared/components/project-status-badge';
import { ErrorState } from '@/shared/components/error-state';
import { appRoutes } from '@/shared/constants/routes';
import { getInitials, formatDate } from '@/shared/utils/format';
import { useProjectDetails } from '../hooks/useProjectDetails';
import { ProjectDetailsSkeleton } from '../components/project-details-skeleton';
import { TrackHoursButton } from '../components/track-hours-button';

const BACK_LABEL = 'Back to Projects';
const DETAILS_TITLE = 'Project Details';
const DESCRIPTION_TITLE = 'Project Description';
const TEAM_TITLE = 'Team Members';
const ERROR_MESSAGE = 'Failed to load project details.';

export function ProjectDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: project, isLoading, isError } = useProjectDetails(id!);

  const handleBack = () => {
    navigate(appRoutes.projects.list);
  };

  if (isLoading) {
    return (
      <div className="p-6 md:p-8">
        <div className="mx-auto max-w-7xl">
          <ProjectDetailsSkeleton />
        </div>
      </div>
    );
  }

  if (isError || !project) {
    return (
      <div className="p-6 md:p-8">
        <div className="mx-auto max-w-7xl">
          <ErrorState message={ERROR_MESSAGE} />
          <div className="mt-4 flex justify-center">
            <Button variant="outline" onClick={handleBack} className="gap-2">
              <ArrowLeft className="size-4" />
              {BACK_LABEL}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <Button variant="ghost" onClick={handleBack} className="gap-2">
          <ArrowLeft className="size-4" />
          {BACK_LABEL}
        </Button>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="h-fit">
            <CardHeader>
              <div className="flex items-center gap-2">
                <img src="/project-details-icon.svg" alt="" className="size-4 shrink-0" />
                <CardTitle className="text-base">{DETAILS_TITLE}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-[auto_1fr] gap-x-16 gap-y-3 text-sm">
                <dt className="text-muted-foreground self-center flex items-center gap-1.5">
                  <img src="/status-icon.svg" alt="" className="size-4 shrink-0" />
                  Status
                </dt>
                <dd>
                  <ProjectStatusBadge status={project.status} />
                </dd>

                <dt className="text-muted-foreground self-center flex items-center gap-1.5">
                  <img src="/pm-icon.svg" alt="" className="size-4 shrink-0" />
                  PM
                </dt>
                <dd>
                  {project.projectManager ? (
                    <div className="flex items-center gap-2">
                      <Avatar size="sm">
                        <AvatarImage
                          src={project.projectManager.avatarUrl ?? undefined}
                          alt={project.projectManager.realName ?? 'PM'}
                        />
                        <AvatarFallback className="text-[10px]">
                          {getInitials(project.projectManager.realName)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{project.projectManager.realName ?? '—'}</span>
                    </div>
                  ) : (
                    <span>—</span>
                  )}
                </dd>

                <dt className="text-muted-foreground self-center flex items-center gap-1.5">
                  <img src="/calendar-icon.svg" alt="" className="size-4 shrink-0" />
                  Start Date
                </dt>
                <dd className="font-medium">{formatDate(project.startDate)}</dd>

                <dt className="text-muted-foreground self-center flex items-center gap-1.5">
                  <Monitor className="size-4 shrink-0" />
                  Domain
                </dt>
                <dd className="font-medium">{project.domain ?? '—'}</dd>
              </dl>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {project.avatarUrl ? (
                      <img
                        src={project.avatarUrl}
                        alt={project.name}
                        className="size-12 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted text-xl">
                        {project.emoji ?? '📁'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <CardTitle className="truncate text-lg">{project.name}</CardTitle>
                      <ProjectStatusBadge status={project.status} className="mt-1" />
                    </div>
                  </div>
                  <TrackHoursButton status={project.status} />
                </div>
              </CardHeader>
            </Card>

            <Card>
              {project.description && (
                <>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <img
                        src="/project-description-icon.svg"
                        className="size-4 text-muted-foreground"
                      />
                      <CardTitle className="text-base">{DESCRIPTION_TITLE}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {project.description}
                    </p>
                  </CardContent>
                </>
              )}
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <img src="/team-members-icon.svg" className="size-4 text-muted-foreground" />
                  <CardTitle className="text-base">{TEAM_TITLE}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {project.members.map(member => (
                    <div key={member.id} className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage
                          src={member.avatarUrl ?? undefined}
                          alt={member.realName ?? 'User'}
                        />
                        <AvatarFallback>{getInitials(member.realName)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{member.realName ?? 'Unknown'}</p>
                        <p className="text-xs capitalize text-muted-foreground">
                          {member.position.toLowerCase().replace('_', ' ')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
