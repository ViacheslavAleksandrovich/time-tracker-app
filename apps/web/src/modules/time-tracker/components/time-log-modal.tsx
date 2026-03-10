import { useEffect } from 'react';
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

import { type TimeLogFormValues, useTimeLogForm } from '../hooks/useTimeLogForm';
import type { TimeLog } from '../types/time-logs.types';

const IS_EDIT_MODE_LABEL = 'Project cannot be changed when editing an entry';

interface TimeLogModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  date: Date;
  editingLog?: TimeLog | null;
  onSubmit: (values: TimeLogFormValues) => void;
  isSubmitting?: boolean;
}

export function TimeLogModal({
  open,
  onOpenChange,
  date,
  editingLog,
  onSubmit,
  isSubmitting = false,
}: TimeLogModalProps) {
  const isEditMode = Boolean(editingLog);
  const { data: projects = [] } = useMyProjects();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useTimeLogForm({
    defaultValues: editingLog
      ? {
          projectId: editingLog.projectId,
          hours: Number(editingLog.hours),
          description: editingLog.description,
        }
      : undefined,
  });

  useEffect(() => {
    if (open) {
      if (editingLog) {
        reset({
          projectId: editingLog.projectId,
          hours: Number(editingLog.hours),
          description: editingLog.description,
        });
      } else {
        reset({ projectId: '', hours: undefined, description: '' });
      }
    }
  }, [open, editingLog, reset]);

  const dayLabel = format(date, 'EEEE | d MMMM');

  const handleFormSubmit = handleSubmit(values => {
    onSubmit(values);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Time Tracking</DialogTitle>
          <p className="text-muted-foreground text-sm">{dayLabel}</p>
        </DialogHeader>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="projectId">
              Project <span className="text-destructive">*</span>
            </Label>
            <Controller
              name="projectId"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange} disabled={isEditMode}>
                  <SelectTrigger
                    id="projectId"
                    className={errors.projectId ? 'border-destructive' : ''}
                  >
                    <Briefcase className="text-muted-foreground size-4 shrink-0" />
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent>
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
            {isEditMode && <p className="text-muted-foreground text-xs">{IS_EDIT_MODE_LABEL}</p>}
            {errors.projectId && (
              <p className="text-destructive text-xs">{errors.projectId.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="hours">
              Hours Worked <span className="text-destructive">*</span>
            </Label>
            <div className="flex items-center gap-2">
              <Input
                id="hours"
                type="number"
                step="0.25"
                min="0.25"
                max="24"
                placeholder="0.0"
                className={`w-20 ${errors.hours ? 'border-destructive' : ''}`}
                {...register('hours', { valueAsNumber: true })}
              />
              <span className="text-muted-foreground text-sm">hours in units</span>
            </div>
            {errors.hours && <p className="text-destructive text-xs">{errors.hours.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">
              Comment <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="description"
              placeholder="Describe the work done"
              rows={4}
              className={errors.description ? 'border-destructive' : ''}
              {...register('description')}
            />
            {errors.description && (
              <p className="text-destructive text-xs">{errors.description.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
