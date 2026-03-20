import { type ReactNode } from 'react';

import { ProjectIcon } from '@/modules/dashboard/components/ProjectIcon';

interface ProjectCellContentProps {
  projectName: string;
  projectAvatarUrl: string | null;
  projectEmoji: string | null;
  projectColor: string;
  children: ReactNode;
}

export function ProjectCellContent({
  projectName,
  projectAvatarUrl,
  projectEmoji,
  projectColor,
  children,
}: ProjectCellContentProps) {
  return (
    <div className="flex items-center gap-2" title={projectName}>
      <ProjectIcon avatarUrl={projectAvatarUrl} emoji={projectEmoji} color={projectColor} />
      {children}
    </div>
  );
}
