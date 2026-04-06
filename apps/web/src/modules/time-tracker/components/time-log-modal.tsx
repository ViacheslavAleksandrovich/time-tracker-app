import { Controller } from 'react-hook-form';

import { format } from 'date-fns';
import { Briefcase } from 'lucide-react';

import { Button } from '@ui/button';
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from '@ui/dialog';
import { Input } from '@ui/input';
import { Label } from '@ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@ui/select';
import { Textarea } from '@ui/textarea';

import { useMyProjects } from '@/modules/projects';
import type { ProjectCard } from '@/shared/types/project';

import { type TimeLogFormValues, useTimeLogForm } from '../hooks/useTimeLogForm';
import type { TimeLog } from '../types/time-logs.types';

interface TimeLogModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  date: Date;
  editingLog?: TimeLog | null;
  onSubmit: (values: TimeLogFormValues) => void;
  isSubmitting?: boolean;
}

interface TimeLogFormProps {
  date: Date;
  editingLog?: TimeLog | null;
  onSubmit: (values: TimeLogFormValues) => void;
  isSubmitting: boolean;
  projects: ProjectCard[];
}

function TimeLogForm({ date, editingLog, onSubmit, isSubmitting, projects }: TimeLogFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useTimeLogForm(
    editingLog
      ? {
          projectId: editingLog.projectId,
          hours: Number(editingLog.hours),
          description: editingLog.description,
        }
      : undefined
  );

  const dayLabel = format(date, 'EEEE | d MMMM');

  return (
    <DialogContent
      aria-describedby={undefined}
      className="flex max-h-dvh w-full flex-col gap-0 overflow-hidden p-0 sm:max-h-[calc(100dvh-2rem)] sm:w-100 sm:max-w-100 sm:rounded-lg"
    >
      <DialogHeader className="shrink-0 gap-2.5 border-b px-5 py-4">
        <DialogTitle className="font-semibold">Time Tracking</DialogTitle>
        <p className="text-muted-foreground text-sm">{dayLabel}</p>
      </DialogHeader>

      <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
        <div className="flex flex-col gap-5 overflow-y-auto px-5 py-5">
          <div className="flex flex-col gap-3">
            <Label htmlFor="projectId" className="font-exo2 text-base leading-none font-semibold">
              Project <span className="text-[#4E916B]">*</span>
            </Label>
            <Controller
              name="projectId"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    id="projectId"
                    className={`w-full ${errors.projectId ? 'border-destructive' : ''}`}
                  >
                    <Briefcase className="text-muted-foreground size-4 shrink-0" />
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    sideOffset={4}
                    className="w-(--radix-select-trigger-width)"
                  >
                    {projects.map(project => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.emoji ? `${project.emoji} ` : ''}
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.projectId && (
              <p className="text-destructive text-xs">{errors.projectId.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <Label htmlFor="hours" className="font-exo2 text-base leading-none font-semibold">
              Hours Worked <span className="text-[#4E916B]">*</span>
            </Label>
            <div className="flex items-center gap-2">
              <Input
                id="hours"
                type="number"
                inputMode="decimal"
                step="any"
                min="0.1"
                max="24"
                placeholder="0.0"
                className={`w-32 ${errors.hours ? 'border-destructive' : ''}`}
                {...register('hours', { valueAsNumber: true })}
              />
              <span className="text-muted-foreground text-sm">hours in units</span>
            </div>
            {errors.hours && <p className="text-destructive text-xs">{errors.hours.message}</p>}
          </div>

          <div className="flex flex-col gap-3">
            <Label htmlFor="description" className="font-exo2 text-base leading-none font-semibold">
              Comment <span className="text-[#4E916B]">*</span>
            </Label>
            <Textarea
              id="description"
              placeholder="Describe the work done"
              className={`h-50 w-full resize-none ${errors.description ? 'border-destructive' : ''}`}
              {...register('description')}
            />
            {errors.description && (
              <p className="text-destructive text-xs">{errors.description.message}</p>
            )}
          </div>
        </div>

        <div className="bg-muted/50 flex shrink-0 justify-end gap-2 border-t px-5 py-4">
          <DialogClose asChild>
            <Button
              type="button"
              variant="outline"
              className="font-exo2 border-border bg-background text-foreground hover:bg-muted h-10 cursor-pointer px-4 text-sm font-medium shadow-[0px_1px_2px_rgba(16,24,40,0.05)]"
            >
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="font-exo2 h-10 cursor-pointer bg-[#4E916B] px-4 text-sm font-medium text-white shadow-[0px_1px_2px_rgba(16,24,40,0.05)] hover:bg-[#3d7557]"
          >
            {isSubmitting ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}

export function TimeLogModal({
  open,
  onOpenChange,
  date,
  editingLog,
  onSubmit,
  isSubmitting = false,
}: TimeLogModalProps) {
  const { data: projects = [] } = useMyProjects();
  const formKey = editingLog ? editingLog.id : `new-${date.toISOString()}-${open}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <TimeLogForm
        key={formKey}
        date={date}
        editingLog={editingLog}
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
        projects={projects}
      />
    </Dialog>
  );
}
