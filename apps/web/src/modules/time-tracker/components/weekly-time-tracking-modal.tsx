import { memo, useState } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import type { Control, UseFormRegister } from 'react-hook-form';

import { format, isFuture, isWeekend, startOfDay } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@ui/button';
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from '@ui/dialog';
import { Input } from '@ui/input';

import { cn } from '@lib/utils';

import { useSaveWeeklyLogs } from '@/modules/time-tracker/hooks/useSaveWeeklyLogs';
import { useWeeklyTimeLogs } from '@/modules/time-tracker/hooks/useWeeklyTimeLogs';
import {
  type WeeklyTrackingFormValues,
  useWeeklyTrackingForm,
} from '@/modules/time-tracker/hooks/useWeeklyTrackingForm';
import {
  formatDateKey,
  formatWeekHeader,
  getWeekDays,
  getWeekStart,
  navigateWeek,
} from '@/modules/time-tracker/utils/week.utils';
import { getApiErrorMessage } from '@/shared/utils/api-error';

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const WEEKDAY_PLACEHOLDER = 'Add a comment (describe the work done)';
const WEEKEND_PLACEHOLDER = 'Add a comment if needed. Thank you for your time and contribution!';

interface WeeklyTimeTrackingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  projectName: string;
}

interface WeeklyTrackingFormProps {
  projectId: string;
  projectName: string;
  onClose: () => void;
}

interface DayRowProps {
  index: number;
  dayDate: Date;
  isLast: boolean;
  isFutureDay: boolean;
  control: Control<WeeklyTrackingFormValues>;
  register: UseFormRegister<WeeklyTrackingFormValues>;
  hoursError?: string;
  descriptionError?: string;
}

function getDotColor(index: number, hasHours: boolean): string {
  const weekend = index >= 5;
  if (weekend) return 'rgba(111,111,111,0.4)';
  if (hasHours) return '#4E916B';
  return '#6B7280';
}

const DayRow = memo(function DayRow({
  index,
  dayDate,
  isLast,
  isFutureDay,
  control,
  register,
  hoursError,
  descriptionError,
}: DayRowProps) {
  const hoursValue = useWatch({ control, name: `days.${index}.hours` });
  const hasHours = parseFloat(hoursValue) > 0;

  const weekend = isWeekend(dayDate);
  const dayName = DAY_NAMES[index];
  const dateLabel = format(dayDate, 'd MMMM');

  const dotColor = getDotColor(index, hasHours);
  const dayNameColor = weekend ? '#6F6F6F' : '#1F1F1F';
  const commentPlaceholder = weekend ? WEEKEND_PLACEHOLDER : WEEKDAY_PLACEHOLDER;

  return (
    <div className={cn('flex flex-col', isFutureDay && 'opacity-80')}>
      <div className="flex flex-col gap-3 bg-white px-6 py-2">
        <div className="flex items-center gap-1 sm:gap-2">
          <div className="flex w-28 shrink-0 items-center sm:w-39">
            <div className="flex w-30 flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <div
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: dotColor }}
                />
                <span
                  className="font-exo2 text-base leading-4.75 font-semibold"
                  style={{ color: dayNameColor }}
                >
                  {dayName}
                </span>
              </div>
              <div className="pl-4">
                <span className="font-onest text-xs leading-4.5 font-medium text-[#6F6F6F]">
                  {dateLabel}
                </span>
              </div>
            </div>
          </div>

          <Controller
            name={`days.${index}.hours`}
            control={control}
            render={({ field: inputField }) => (
              <Input
                {...inputField}
                type="number"
                step="any"
                min="0"
                max="24"
                placeholder="0.0"
                disabled={isFutureDay}
                className={`font-exo2 h-9 w-16 shrink-0 rounded-[6px] border-[#E0E1E2] px-3 py-1.5 text-center text-sm leading-6 ${hoursError ? 'border-destructive' : ''}`}
              />
            )}
          />

          <Input
            {...register(`days.${index}.description`)}
            type="text"
            placeholder={commentPlaceholder}
            disabled={isFutureDay}
            className={`font-onest h-9 min-w-0 flex-1 rounded-[6px] border-[#E0E1E2] px-5 text-sm leading-4.5 ${descriptionError ? 'border-destructive' : ''}`}
          />
        </div>

        {(hoursError ?? descriptionError) && (
          <div className="flex items-start gap-1 sm:gap-2">
            <div className="w-28 shrink-0 sm:w-39" />
            {hoursError ? (
              <p className="font-onest text-destructive min-w-9 shrink-0 text-xs">{hoursError}</p>
            ) : (
              <div className="min-w-9 shrink-0" />
            )}
            {descriptionError && (
              <p className="font-onest text-destructive flex-1 text-xs">{descriptionError}</p>
            )}
          </div>
        )}
      </div>

      {!isLast && <div className="mx-6 h-px bg-[#E5E7EB]" />}
    </div>
  );
});

function WeeklyTrackingForm({ projectId, projectName, onClose }: WeeklyTrackingFormProps) {
  const [weekStart, setWeekStart] = useState<Date>(() => getWeekStart(new Date()));

  const weekDays = getWeekDays(weekStart);
  const from = formatDateKey(weekDays[0]);
  const to = formatDateKey(weekDays[6]);

  const { data: logs = [] } = useWeeklyTimeLogs(from, to);

  const { form, fields, totalHours } = useWeeklyTrackingForm(weekStart, logs);
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const { save } = useSaveWeeklyLogs(onClose);

  const rootError =
    errors.days?.root?.message ??
    (Array.isArray(errors.days)
      ? undefined
      : (errors.days as { message?: string } | undefined)?.message);

  function handleNavigate(direction: 'prev' | 'next') {
    setWeekStart(prev => navigateWeek(prev, direction));
  }

  async function onSubmit(values: Parameters<typeof save>[0]['values']) {
    try {
      await save({ projectId, values });
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to save time logs'));
    }
  }

  return (
    <DialogContent
      aria-describedby={undefined}
      className="flex max-h-[calc(100dvh-2rem)] w-[min(800px,calc(100vw-2rem))] max-w-[min(800px,calc(100vw-2rem))] flex-col gap-0 overflow-hidden rounded-xl border border-[#E0E1E2] p-0 shadow-none sm:max-w-[min(800px,calc(100vw-2rem))]"
    >
      <DialogHeader className="shrink-0 gap-2.5 border-b border-[#E0E1E2] px-6 py-4">
        <DialogTitle className="font-exo2 text-lg leading-5.5 font-semibold text-[#111827]">
          Time Tracking
        </DialogTitle>
        <p className="font-onest text-sm leading-4.5 text-[#6F6F6F]">{projectName}</p>
      </DialogHeader>

      <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <div className="flex shrink-0 items-center justify-center gap-3 py-3">
            <button
              type="button"
              onClick={() => handleNavigate('prev')}
              aria-label="Previous week"
              className="flex size-9 items-center justify-center rounded-md border border-[#E0E1E2] bg-white hover:bg-[#F9FAFB]"
            >
              <ChevronLeft className="size-4 text-[#1F1F1F]" />
            </button>
            <div className="flex h-9 min-w-46 items-center justify-center rounded-md border border-[#E0E1E2] bg-white px-4 whitespace-nowrap">
              <span className="font-onest text-sm leading-5 font-medium text-[#1F1F1F]">
                {formatWeekHeader(weekStart)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleNavigate('next')}
              aria-label="Next week"
              className="flex size-9 items-center justify-center rounded-md border border-[#E0E1E2] bg-white hover:bg-[#F9FAFB]"
            >
              <ChevronRight className="size-4 text-[#1F1F1F]" />
            </button>
          </div>

          <div className="flex flex-col">
            {fields.map((field, index) => {
              const dayErrors = Array.isArray(errors.days) ? errors.days[index] : undefined;
              const isFutureDay = isFuture(startOfDay(weekDays[index]));
              return (
                <DayRow
                  key={field.id}
                  index={index}
                  dayDate={weekDays[index]}
                  isLast={index === fields.length - 1}
                  isFutureDay={isFutureDay}
                  control={control}
                  register={register}
                  hoursError={dayErrors?.hours?.message}
                  descriptionError={dayErrors?.description?.message}
                />
              );
            })}
          </div>

          <div className="flex shrink-0 items-center justify-end gap-3 px-6 py-4.75">
            <span className="font-exo2 text-base leading-4.75 font-semibold text-[#6F6F6F]">
              Total for the week:
            </span>
            <span className="font-exo2 text-base leading-4.75 font-semibold text-[#1F1F1F]">
              {totalHours.toFixed(1)}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[#E0E1E2] bg-[#F9FAFB] px-6 py-5">
          {rootError && <p className="font-onest text-destructive mr-auto text-sm">{rootError}</p>}
          <DialogClose asChild>
            <Button
              type="button"
              variant="outline"
              className="font-exo2 h-10 w-25.25 cursor-pointer rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#1F1F1F] shadow-[0px_1px_2px_rgba(16,24,40,0.05)] hover:bg-gray-50"
            >
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="font-exo2 h-10 w-25.25 cursor-pointer rounded-lg bg-[#4E916B] px-4 py-2 text-sm font-medium text-white shadow-[0px_1px_2px_rgba(16,24,40,0.05)] hover:bg-[#3d7557]"
          >
            {isSubmitting ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}

export function WeeklyTimeTrackingModal({
  open,
  onOpenChange,
  projectId,
  projectName,
}: WeeklyTimeTrackingModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && (
        <WeeklyTrackingForm
          projectId={projectId}
          projectName={projectName}
          onClose={() => onOpenChange(false)}
        />
      )}
    </Dialog>
  );
}
