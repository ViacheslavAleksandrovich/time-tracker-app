import { useForm } from 'react-hook-form';

import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod/v4';

const MIN_HOURS = 0.1;
const MAX_HOURS = 24;

export const timeLogSchema = z.object({
  projectId: z.string().min(1, 'Please select a project'),
  hours: z
    .number({ error: 'Please enter the number of hours' })
    .min(MIN_HOURS, 'Enter valid hours (0.1–24)')
    .max(MAX_HOURS, 'Enter valid hours (0.1–24)'),
  description: z.string().min(1, 'Please add a comment'),
});

export type TimeLogFormValues = z.infer<typeof timeLogSchema>;

interface UseTimeLogFormOptions {
  defaultValues?: Partial<TimeLogFormValues>;
}

export const useTimeLogForm = (options: UseTimeLogFormOptions = {}) => {
  return useForm<TimeLogFormValues>({
    resolver: zodResolver(timeLogSchema),
    defaultValues: {
      projectId: '',
      hours: undefined,
      description: '',
      ...options.defaultValues,
    },
  });
};
