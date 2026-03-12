import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { timeLogsApi } from '@/modules/time-tracker/api/time-logs.api';
import { timeLogQueryKeys } from '@/modules/time-tracker/hooks/query-keys';
import type { WeeklyTrackingFormValues } from '@/modules/time-tracker/hooks/useWeeklyTrackingForm';

export interface SaveWeeklyLogsArgs {
  projectId: string;
  values: WeeklyTrackingFormValues;
}

async function saveWeeklyLogs({ projectId, values }: SaveWeeklyLogsArgs): Promise<void> {
  for (const day of values.days) {
    const parsedHours = parseFloat(day.hours);
    const hasHours = !isNaN(parsedHours) && parsedHours > 0;

    if (day.existingLogId) {
      if (!hasHours) {
        await timeLogsApi.remove(day.existingLogId);
      } else {
        await timeLogsApi.update(day.existingLogId, {
          hours: parsedHours,
          description: day.description,
        });
      }
    } else if (hasHours) {
      await timeLogsApi.create({
        projectId,
        date: day.date,
        hours: parsedHours,
        description: day.description,
      });
    }
  }
}

export function useSaveWeeklyLogs(onSuccess: () => void) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: saveWeeklyLogs,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: timeLogQueryKeys.my() });
      toast.success('Time logs saved successfully');
    },
  });

  const save = async (args: SaveWeeklyLogsArgs) => {
    await mutation.mutateAsync(args);
    onSuccess();
  };

  return { save };
}
