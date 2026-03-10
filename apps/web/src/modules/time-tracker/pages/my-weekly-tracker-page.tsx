import { useState } from 'react';

import { isSameMonth, parseISO } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '@ui/button';
import { Skeleton } from '@ui/skeleton';

import { ErrorState } from '@/shared/components/error-state';

import { DayBlock } from '../components/day-block';
import { DeleteTimeLogDialog } from '../components/delete-time-log-dialog';
import { MiniCalendar } from '../components/mini-calendar';
import { TimeLogModal } from '../components/time-log-modal';
import { useCreateTimeLog } from '../hooks/useCreateTimeLog';
import { useDeleteTimeLog } from '../hooks/useDeleteTimeLog';
import { type TimeLogFormValues } from '../hooks/useTimeLogForm';
import { useUpdateTimeLog } from '../hooks/useUpdateTimeLog';
import { useWeeklyTimeLogs } from '../hooks/useWeeklyTimeLogs';
import type { TimeLog } from '../types/time-logs.types';
import {
  formatDateKey,
  formatHours,
  formatWeekHeader,
  getWeekDays,
  getWeekStart,
  navigateWeek,
} from '../utils/week.utils';

const PAGE_TITLE = 'My Weekly Tracker';

export function MyWeeklyTrackerPage() {
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(() => getWeekStart(new Date()));
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => new Date());

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [editingLog, setEditingLog] = useState<TimeLog | null>(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [logToDelete, setLogToDelete] = useState<TimeLog | null>(null);

  const weekDays = getWeekDays(currentWeekStart);
  const from = formatDateKey(weekDays[0]);
  const to = formatDateKey(weekDays[6]);

  const { data: logs = [], isError, isPending, refetch } = useWeeklyTimeLogs(from, to);

  const { mutate: createLog, isPending: isCreating } = useCreateTimeLog();
  const { mutate: updateLog, isPending: isUpdating } = useUpdateTimeLog();
  const { mutate: deleteLog } = useDeleteTimeLog();

  const logsByDate = weekDays.reduce<Record<string, TimeLog[]>>((acc, day) => {
    const key = formatDateKey(day);
    acc[key] = logs.filter(log => {
      const logDate = log.date.split('T')[0];
      return logDate === key;
    });
    return acc;
  }, {});

  const loggedHoursByDate = Object.fromEntries(
    Object.entries(logsByDate).map(([date, dayLogs]) => [
      date,
      dayLogs.reduce((sum, log) => sum + Number(log.hours), 0),
    ])
  );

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
      <div className="p-6 md:p-8">
        <ErrorState message="Failed to load entries. Please try again." onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-6 text-2xl font-bold">{PAGE_TITLE}</h1>

        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="flex-1">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleNavigateWeek('prev')}
                  aria-label="Previous week"
                >
                  <ChevronLeft className="size-5" />
                </Button>
                <span className="text-sm font-semibold">{formatWeekHeader(currentWeekStart)}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleNavigateWeek('next')}
                  aria-label="Next week"
                >
                  <ChevronRight className="size-5" />
                </Button>
              </div>
              <div className="text-muted-foreground text-sm">
                Total for the week:{' '}
                <span className="text-foreground font-semibold">{formatHours(totalWeekHours)}</span>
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

          <div className="w-full lg:w-72 xl:w-80">
            <MiniCalendar
              viewMonth={calendarMonth}
              selectedWeekStart={currentWeekStart}
              loggedHoursByDate={loggedHoursByDate}
              onDateClick={handleCalendarDateClick}
              onMonthChange={setCalendarMonth}
            />
          </div>
        </div>
      </div>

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
