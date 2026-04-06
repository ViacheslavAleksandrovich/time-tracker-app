import { useState } from 'react';

import { isFuture, isSameMonth, parseISO, startOfDay } from 'date-fns';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';

import { Separator } from '@ui/separator';
import { Sheet, SheetContent, SheetTitle } from '@ui/sheet';
import { Skeleton } from '@ui/skeleton';

import { ErrorState } from '@/shared/components/error-state';

import { DayBlock } from '../components/day-block';
import { DeleteTimeLogDialog } from '../components/delete-time-log-dialog';
import { MiniCalendar } from '../components/mini-calendar';
import { TimeLogModal } from '../components/time-log-modal';
import { useCreateTimeLog } from '../hooks/useCreateTimeLog';
import { useDeleteTimeLog } from '../hooks/useDeleteTimeLog';
import { useMonthlyTimeLogs } from '../hooks/useMonthlyTimeLogs';
import { type TimeLogFormValues } from '../hooks/useTimeLogForm';
import { useUpdateTimeLog } from '../hooks/useUpdateTimeLog';
import { useWeeklyTimeLogs } from '../hooks/useWeeklyTimeLogs';
import type { TimeLog } from '../types/time-logs.types';
import {
  formatDateKey,
  formatHours,
  formatWeekHeader,
  getMonthRange,
  getWeekDays,
  getWeekStart,
  navigateWeek,
  parseDateKey,
} from '../utils/week.utils';

const PAGE_TITLE = 'My Weekly Tracker';
const PAGE_DESCRIPTION =
  'Your working day is displayed here. Add your practice calendar today and easily monitor your productivity.';

export function MyWeeklyTrackerPage() {
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(() => getWeekStart(new Date()));
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => new Date());
  const [calendarOpen, setCalendarOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [editingLog, setEditingLog] = useState<TimeLog | null>(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [logToDelete, setLogToDelete] = useState<TimeLog | null>(null);

  const weekDays = getWeekDays(currentWeekStart);
  const from = formatDateKey(weekDays[0]);
  const to = formatDateKey(weekDays[6]);

  const monthRange = getMonthRange(calendarMonth);

  const { data: logs = [], isError, isPending, refetch } = useWeeklyTimeLogs(from, to);
  const { data: monthLogs = [] } = useMonthlyTimeLogs(monthRange.from, monthRange.to);

  const { mutate: createLog, isPending: isCreating } = useCreateTimeLog();
  const { mutate: updateLog, isPending: isUpdating } = useUpdateTimeLog();
  const { mutate: deleteLog } = useDeleteTimeLog();

  const logsByDate = weekDays.reduce<Record<string, TimeLog[]>>((acc, day) => {
    const key = formatDateKey(day);
    acc[key] = logs.filter(log => parseDateKey(log.date) === key);
    return acc;
  }, {});

  const loggedHoursByDate = Object.fromEntries(
    Object.entries(logsByDate).map(([date, dayLogs]) => [
      date,
      dayLogs.reduce((sum, log) => sum + Number(log.hours), 0),
    ])
  );

  const calendarHoursByDate = monthLogs.reduce<Record<string, number>>((acc, log) => {
    const key = parseDateKey(log.date);
    acc[key] = (acc[key] ?? 0) + Number(log.hours);
    return acc;
  }, {});

  const totalWeekHours = Object.values(loggedHoursByDate).reduce((sum, h) => sum + h, 0);

  function handleNavigateWeek(direction: 'prev' | 'next') {
    const newWeekStart = navigateWeek(currentWeekStart, direction);
    setCurrentWeekStart(newWeekStart);
    if (!isSameMonth(newWeekStart, calendarMonth)) {
      setCalendarMonth(newWeekStart);
    }
  }

  function handleCalendarDateClick(date: Date) {
    const newWeekStart = getWeekStart(date);
    setCurrentWeekStart(newWeekStart);
    if (!isSameMonth(date, calendarMonth)) {
      setCalendarMonth(date);
    }
  }

  function handleAddLog(date: Date) {
    if (isFuture(startOfDay(date))) return;
    setSelectedDate(date);
    setEditingLog(null);
    setModalOpen(true);
  }

  function handleEditLog(log: TimeLog) {
    const logDate = parseISO(log.date);
    setSelectedDate(logDate);
    setEditingLog(log);
    setModalOpen(true);
  }

  function handleDeleteLog(log: TimeLog) {
    setLogToDelete(log);
    setDeleteDialogOpen(true);
  }

  function handleModalSubmit(values: TimeLogFormValues) {
    if (editingLog) {
      updateLog(
        {
          id: editingLog.id,
          payload: {
            projectId: values.projectId,
            hours: values.hours,
            description: values.description,
          },
        },
        { onSuccess: () => setModalOpen(false) }
      );
    } else {
      createLog(
        {
          projectId: values.projectId,
          date: formatDateKey(selectedDate),
          hours: values.hours,
          description: values.description,
        },
        { onSuccess: () => setModalOpen(false) }
      );
    }
  }

  function handleConfirmDelete() {
    if (!logToDelete) return;
    deleteLog(logToDelete.id, {
      onSuccess: () => {
        setDeleteDialogOpen(false);
        setLogToDelete(null);
      },
    });
  }

  function handleCancelDelete() {
    setDeleteDialogOpen(false);
    setLogToDelete(null);
  }

  if (isError) {
    return (
      <div className="p-4 sm:p-6 md:p-8">
        <ErrorState message="Failed to load entries. Please try again." onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 md:p-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="font-exo2 text-foreground text-lg leading-none font-bold">{PAGE_TITLE}</h1>
        <p className="font-onest text-muted-foreground mt-2 text-sm">{PAGE_DESCRIPTION}</p>
        <Separator className="mt-2 mb-6" />

        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="min-w-0 flex-1">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <div className="flex items-center justify-between gap-2 sm:justify-start sm:gap-5">
                <button
                  onClick={() => handleNavigateWeek('prev')}
                  aria-label="Previous week"
                  className="border-border bg-background flex size-9 shrink-0 items-center justify-center rounded-md border"
                >
                  <ChevronLeft className="text-foreground size-4" />
                </button>
                <span className="font-exo2 text-foreground text-center text-base leading-none font-semibold sm:text-lg">
                  {formatWeekHeader(currentWeekStart)}
                </span>
                <button
                  onClick={() => handleNavigateWeek('next')}
                  aria-label="Next week"
                  className="border-border bg-background flex size-9 shrink-0 items-center justify-center rounded-md border"
                >
                  <ChevronRight className="text-foreground size-4" />
                </button>
              </div>
              <div className="flex items-center gap-3 sm:justify-end">
                <div className="flex items-center gap-3">
                  <span className="font-exo2 text-muted-foreground text-sm font-semibold sm:text-base">
                    Total for the week:
                  </span>
                  <span className="font-exo2 text-foreground text-sm font-semibold sm:text-base">
                    {formatHours(totalWeekHours)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {isPending
                ? weekDays.map(day => (
                    <Skeleton key={formatDateKey(day)} className="h-16 w-full rounded-lg" />
                  ))
                : weekDays.map(day => {
                    const key = formatDateKey(day);
                    return (
                      <DayBlock
                        key={key}
                        date={day}
                        logs={logsByDate[key] ?? []}
                        onAddLog={handleAddLog}
                        onEditLog={handleEditLog}
                        onDeleteLog={handleDeleteLog}
                      />
                    );
                  })}
            </div>
          </div>

          <div className="hidden w-full lg:block lg:w-72 xl:w-80">
            <MiniCalendar
              viewMonth={calendarMonth}
              loggedHoursByDate={calendarHoursByDate}
              onDateClick={handleCalendarDateClick}
              onMonthChange={setCalendarMonth}
            />
          </div>
        </div>
      </div>

      <button
        onClick={() => setCalendarOpen(true)}
        aria-label="Open calendar"
        className="border-border bg-background fixed right-5 bottom-5 z-40 flex size-13 items-center justify-center rounded-full border shadow-md transition-shadow hover:shadow-lg lg:hidden"
      >
        <CalendarDays className="text-foreground size-5" />
      </button>

      <Sheet open={calendarOpen} onOpenChange={setCalendarOpen}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className="flex flex-col gap-0 rounded-t-2xl p-0 lg:hidden"
        >
          <SheetTitle className="font-onest border-border text-foreground border-b px-4 py-3.5 text-[15px] font-semibold">
            Calendar
          </SheetTitle>
          <div className="p-4">
            <MiniCalendar
              viewMonth={calendarMonth}
              loggedHoursByDate={calendarHoursByDate}
              onDateClick={date => {
                handleCalendarDateClick(date);
                setCalendarOpen(false);
              }}
              onMonthChange={setCalendarMonth}
            />
          </div>
        </SheetContent>
      </Sheet>

      <TimeLogModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        date={selectedDate}
        editingLog={editingLog}
        onSubmit={handleModalSubmit}
        isSubmitting={isCreating || isUpdating}
      />

      <DeleteTimeLogDialog
        open={deleteDialogOpen}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}
