export interface TimeLogProject {
  id: string;
  name: string;
  emoji: string | null;
  avatarUrl: string | null;
}

export interface TimeLog {
  id: string;
  userId: string;
  projectId: string;
  date: string;
  hours: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  project: TimeLogProject;
}

export interface TimeLogsListResponse {
  success: boolean;
  data: TimeLog[];
}

export interface TimeLogResponse {
  success: boolean;
  data: TimeLog;
}

export interface CreateTimeLogPayload {
  projectId: string;
  date: string;
  hours: number;
  description: string;
}

export interface UpdateTimeLogPayload {
  projectId?: string;
  date?: string;
  hours?: number;
  description?: string;
}
