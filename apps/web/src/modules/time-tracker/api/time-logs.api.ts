import { privateApiClient } from '@/shared/api';
import { apiEndpoints } from '@/shared/constants/api';

import type {
  BulkSavePayload,
  CreateTimeLogPayload,
  TimeLog,
  TimeLogResponse,
  TimeLogsListResponse,
  UpdateTimeLogPayload,
} from '../types/time-logs.types';

export const timeLogsApi = {
  async getMyLogs(from: string, to: string): Promise<TimeLog[]> {
    const { data } = await privateApiClient.get<TimeLogsListResponse>(apiEndpoints.timeLogs.my, {
      params: { from, to },
    });
    return data.data;
  },

  async create(payload: CreateTimeLogPayload): Promise<TimeLog> {
    const { data } = await privateApiClient.post<TimeLogResponse>(
      apiEndpoints.timeLogs.create,
      payload
    );
    return data.data;
  },

  async bulkSave(payload: BulkSavePayload): Promise<void> {
    await privateApiClient.put(apiEndpoints.timeLogs.bulk, payload);
  },

  async update(id: string, payload: UpdateTimeLogPayload): Promise<TimeLog> {
    const { data } = await privateApiClient.put<TimeLogResponse>(
      apiEndpoints.timeLogs.update(id),
      payload
    );
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await privateApiClient.delete(apiEndpoints.timeLogs.remove(id));
  },
};
