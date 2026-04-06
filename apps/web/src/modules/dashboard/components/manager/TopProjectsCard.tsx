import { Link } from 'react-router-dom';

import { BarChart3 } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@ui/card';
import { Skeleton } from '@ui/skeleton';

import { appRoutes } from '@/shared/constants/routes';

interface TopProject {
  name: string;
  hours: number;
  memberCount: number;
}

interface TopProjectsCardProps {
  projects: TopProject[];
  isLoading: boolean;
}

export function TopProjectsCard({ projects, isLoading }: TopProjectsCardProps) {
  const maxHours = projects[0]?.hours ?? 1;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="font-onest text-sm font-semibold">Top Projects by Hours</CardTitle>
          <Link
            to={appRoutes.manager.timeTracking}
            className="text-muted-foreground hover:text-foreground font-onest text-xs transition-colors"
          >
            Full report
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 pb-5">
        {isLoading ? (
          <>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex justify-between">
                  <Skeleton className="h-3.5 w-32" />
                  <Skeleton className="h-3.5 w-16" />
                </div>
                <Skeleton className="h-2 w-full rounded-full" />
              </div>
            ))}
          </>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8">
            <BarChart3 className="text-muted-foreground size-8" />
            <p className="text-muted-foreground font-onest text-sm">No data this month</p>
          </div>
        ) : (
          projects.map(project => {
            const widthPercent = maxHours > 0 ? (project.hours / maxHours) * 100 : 0;
            return (
              <div key={project.name} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-onest min-w-0 truncate text-sm font-medium">{project.name}</p>
                  <div className="shrink-0 text-right">
                    <span className="font-exo2 text-sm font-semibold">
                      {project.hours.toFixed(1)} h
                    </span>
                    <span className="text-muted-foreground ml-1 text-xs">
                      · {project.memberCount} member{project.memberCount !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E5E5]">
                  <div
                    className="h-full rounded-full bg-[#4B8A67] transition-all duration-500"
                    style={{ width: `${widthPercent}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
