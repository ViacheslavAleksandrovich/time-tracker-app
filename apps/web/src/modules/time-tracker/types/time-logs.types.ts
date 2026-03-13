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

export interface BulkCreateItem {
  projectId: string;
  date: string;
  hours: number;
  description: string;
}

export interface BulkUpdateItem {
  id: string;
  hours: number;
  description: string;
}

export interface BulkDeleteItem {
  id: string;
}

export interface BulkSavePayload {
  create: BulkCreateItem[];
  update: BulkUpdateItem[];
  delete: BulkDeleteItem[];
}
