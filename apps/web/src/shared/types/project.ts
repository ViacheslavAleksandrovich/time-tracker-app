export const ProjectStatus = {
  NOT_STARTED: 'NOT_STARTED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  PAUSED: 'PAUSED',
  CANCELLED: 'CANCELLED',
} as const;

export type ProjectStatus = (typeof ProjectStatus)[keyof typeof ProjectStatus];

export interface ProjectMember {
  id: string;
  realName: string | null;
  avatarUrl: string | null;
  position: string;
}

export interface ProjectManager {
  id: string;
  realName: string | null;
  avatarUrl: string | null;
}

export interface ProjectCard {
  id: string;
  name: string;
  emoji: string | null;
  status: ProjectStatus;
  avatarUrl: string | null;
  totalHours: number;
  members: ProjectMember[];
}

export interface ProjectDetails {
  id: string;
  name: string;
  emoji: string | null;
  status: ProjectStatus;
  avatarUrl: string | null;
  startDate: string | null;
  endDate: string | null;
  domain: string | null;
  description: string | null;
  totalHours: number;
  projectManager: ProjectManager | null;
  members: ProjectMember[];
  technologies: ProjectTechnology[];
}

export interface ProjectTechnology {
  id: string;
  name: string;
  type: string;
  image: string | null;
}
