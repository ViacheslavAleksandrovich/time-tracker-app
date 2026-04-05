import { Briefcase } from 'lucide-react';

import type { CandidateProject } from '../../types/scoring.types';

interface ProjectsListProps {
  projects?: CandidateProject[];
}

export const ProjectsList = ({ projects = [] }: ProjectsListProps) => {
  if (projects.length === 0) return null;

  return (
    <div className="space-y-1.5">
      <span className="text-muted-foreground text-xs font-medium">Active Projects</span>
      <ul className="space-y-1">
        {projects.map(project => (
          <li key={project.name} className="flex items-center gap-1.5 text-xs">
            <Briefcase size={10} className="text-muted-foreground shrink-0" />
            <span className="font-medium">{project.name}</span>
            {project.domain && (
              <span className="text-muted-foreground opacity-70">· {project.domain}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};
