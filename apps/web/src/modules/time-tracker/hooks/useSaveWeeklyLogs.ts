import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { timeLogsApi } from '@/modules/time-tracker/api/time-logs.api';
import { timeLogQueryKeys } from '@/modules/time-tracker/hooks/query-keys';
import type { WeeklyTrackingFormValues } from '@/modules/time-tracker/hooks/useWeeklyTrackingForm';
import type { BulkSavePayload } from '@/modules/time-tracker/types/time-logs.types';

export interface SaveAllWeeksArgs {
  projectId: string;
  allDrafts: Record<string, WeeklyTrackingFormValues['days']>;
}

function buildBulkPayload(
  projectId: string,
  allDrafts: SaveAllWeeksArgs['allDrafts']
): BulkSavePayload {
  const payload: BulkSavePayload = { create: [], update: [], delete: [] };

  for (const days of Object.values(allDrafts)) {
    for (const day of days) {
      const parsedHours = parseFloat(day.hours);
      const hasHours = !isNaN(parsedHours) && parsedHours > 0;
      const hasDescription = day.description.trim() !== '';
      const shouldSave = hasHours || hasDescription;
      const hoursToSave = hasHours ? parsedHours : 0;

      if (day.existingLogId) {
        if (!shouldSave) {
          payload.delete.push({ id: day.existingLogId });
        } else {
          payload.update.push({
            id: day.existingLogId,
            hours: hoursToSave,
            description: day.description,
          });
        }
      } else if (shouldSave) {
        payload.create.push({
          projectId,
          date: day.date,
          hours: hoursToSave,
          description: day.description,
        });
      }
    }
  }

  return payload;
}

export function useSaveWeeklyLogs() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ projectId, allDrafts }: SaveAllWeeksArgs) =>
      timeLogsApi.bulkSave(buildBulkPayload(projectId, allDrafts)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: timeLogQueryKeys.my() });
      toast.success('Time logs saved successfully');
    },
  });

  const save = async (args: SaveAllWeeksArgs) => {
    await mutation.mutateAsync(args);
  };

  return { save };
}
