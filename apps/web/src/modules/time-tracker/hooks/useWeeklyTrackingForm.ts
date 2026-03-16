import { useEffect, useRef } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';

import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod/v4';

import {
  MAX_DESCRIPTION_LENGTH,
  MAX_HOURS,
} from '@/modules/time-tracker/constants/time-logs.constants';
import type { TimeLog } from '@/modules/time-tracker/types/time-logs.types';
import { formatDateKey, getWeekDays } from '@/modules/time-tracker/utils/week.utils';

const weeklyDaySchema = z
  .object({
    date: z.string(),
    existingLogId: z.string().nullable(),
    hours: z.string(),
    description: z
      .string()
      .max(MAX_DESCRIPTION_LENGTH, `Comment must not exceed ${MAX_DESCRIPTION_LENGTH} characters`),
  })
  .refine(
    day => {
      const parsed = parseFloat(day.hours);
      if (day.hours === '' || day.hours === '0' || day.hours === '0.0') return true;
      if (isNaN(parsed)) return false;
      return parsed >= 0 && parsed <= MAX_HOURS;
    },
    {
      message: 'Enter valid hours (0.0–24.0)',
      path: ['hours'],
    }
  )
  .refine(
    day => {
      const parsed = parseFloat(day.hours);
      const hasHours = !isNaN(parsed) && parsed > 0;
      if (hasHours && day.description.trim() === '') return false;
      return true;
    },
    {
      message: 'Add a comment for days with logged hours',
      path: ['description'],
    }
  );

export const weeklyTrackingSchema = z
  .object({
    days: z.array(weeklyDaySchema),
  })
  .refine(
    form =>
      form.days.some(day => {
        const parsed = parseFloat(day.hours);
        const hasHours = !isNaN(parsed) && parsed > 0;
        const hasDescription = day.description.trim() !== '';
        return hasHours || hasDescription;
      }),
    {
      message: 'Fill in at least one day',
      path: ['days'],
    }
  );

export type WeeklyTrackingFormValues = z.infer<typeof weeklyTrackingSchema>;
export type WeeklyDayFormValue = WeeklyTrackingFormValues['days'][number];

function buildDays(
  weekStart: Date,
  logs: TimeLog[],
  draft?: WeeklyDayFormValue[]
): WeeklyDayFormValue[] {
  const days = getWeekDays(weekStart);
  return days.map((day, index) => {
    const key = formatDateKey(day);
    const existing = logs.find(log => log.date.slice(0, 10) === key);
    const draftDay = draft?.[index];

    if (draftDay && draftDay.date === key) {
      return {
        ...draftDay,
        existingLogId: existing?.id ?? draftDay.existingLogId,
      };
    }

    return {
      date: key,
      existingLogId: existing?.id ?? null,
      hours: existing ? String(existing.hours) : '',
      description: existing?.description ?? '',
    };
  });
}

export function useWeeklyTrackingForm(weekStart: Date, logs: TimeLog[]) {
  const weekStartKey = formatDateKey(weekStart);
  const draftsRef = useRef<Record<string, WeeklyDayFormValue[]>>({});
  const prevWeekKeyRef = useRef<string>(weekStartKey);
  const savedKeysRef = useRef<Set<string>>(new Set());

  const form = useForm<WeeklyTrackingFormValues>({
    resolver: zodResolver(weeklyTrackingSchema),
    defaultValues: {
      days: buildDays(weekStart, logs),
    },
  });

  const { fields } = useFieldArray({ control: form.control, name: 'days' });

  const watchedHours = useWatch({
    control: form.control,
    name: [
      'days.0.hours',
      'days.1.hours',
      'days.2.hours',
      'days.3.hours',
      'days.4.hours',
      'days.5.hours',
      'days.6.hours',
    ],
  });

  const totalHours = watchedHours.reduce((sum, h) => {
    const parsed = parseFloat(h ?? '');
    return sum + (isNaN(parsed) ? 0 : parsed);
  }, 0);

  const { reset, getValues } = form;

  const logsKey = logs.map(l => `${l.id}:${l.hours}:${l.description}`).join('|');

  useEffect(() => {
    const prevKey = prevWeekKeyRef.current;

    if (prevKey !== weekStartKey) {
      if (!savedKeysRef.current.has(prevKey)) {
        draftsRef.current[prevKey] = getValues().days;
      }
      prevWeekKeyRef.current = weekStartKey;
    }

    if (savedKeysRef.current.has(weekStartKey)) {
      savedKeysRef.current.delete(weekStartKey);
      delete draftsRef.current[weekStartKey];
    }

    const draft = draftsRef.current[weekStartKey];
    reset({ days: buildDays(weekStart, logs, draft) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStartKey, logsKey, reset]);

  function clearDraft(key: string) {
    delete draftsRef.current[key];
    savedKeysRef.current.add(key);
  }

  function getAllDrafts(): Record<string, WeeklyDayFormValue[]> {
    const current = getValues().days;
    return {
      ...draftsRef.current,
      [weekStartKey]: current,
    };
  }

  return { form, fields, totalHours, weekStartKey, clearDraft, getAllDrafts };
}
