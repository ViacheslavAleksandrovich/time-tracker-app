import { useForm } from 'react-hook-form';

import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod/v4';

import { MAX_DESCRIPTION_LENGTH, MAX_HOURS, MIN_HOURS } from '../constants/time-logs.constants';

export const timeLogSchema = z.object({
  projectId: z.string().min(1, 'Please select a project'),
  hours: z
    .number({ error: 'Please enter the number of hours' })
    .min(MIN_HOURS, 'Enter valid hours (0.1–24)')
    .max(MAX_HOURS, 'Enter valid hours (0.1–24)'),
  description: z
    .string()
    .min(1, 'Please add a comment')
    .max(MAX_DESCRIPTION_LENGTH, `Comment must not exceed ${MAX_DESCRIPTION_LENGTH} characters`),
});

export type TimeLogFormValues = z.infer<typeof timeLogSchema>;

export const useTimeLogForm = (defaultValues?: Partial<TimeLogFormValues>) => {
  return useForm<TimeLogFormValues>({
    resolver: zodResolver(timeLogSchema),
    defaultValues: {
      projectId: '',
      hours: undefined,
      description: '',
      ...defaultValues,
    },
  });
};
