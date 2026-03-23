import { COLUMN_ICON } from '@/modules/dashboard/components/team-report-table/header-icons';

import type { ChipConfig, ListFilterKey, StaticColumn } from './types';

export const LIST_FILTERABLE_COLS = new Set<StaticColumn>(['employee', 'projects', 'pm']);

export const RANGE_FILTERABLE_COLS = new Set<StaticColumn>(['total', 'employedTime', 'ptoHours']);

export const STATIC_COLUMNS_BEFORE_WEEKS: StaticColumn[] = ['employee', 'projects'];

export const STATIC_COLUMNS_AFTER_WEEKS: StaticColumn[] = [
  'total',
  'employedTime',
  'ptoHours',
  'pm',
  'format',
];

export const STATIC_COLUMN_LABELS: Record<StaticColumn, string> = {
  employee: 'Employee',
  projects: 'Projects',
  total: 'Total',
  employedTime: 'Employed Time %',
  ptoHours: 'PTO Hours',
  pm: 'PM',
  format: 'Format',
};

export const STATIC_COLUMN_ICONS: Record<StaticColumn, React.ReactNode> = {
  employee: COLUMN_ICON.employee,
  projects: COLUMN_ICON.projects,
  total: COLUMN_ICON.total,
  employedTime: COLUMN_ICON.employedTime,
  ptoHours: COLUMN_ICON.ptoHours,
  pm: COLUMN_ICON.pm,
  format: COLUMN_ICON.format,
};

export const WORK_FORMAT_OPTIONS = [
  { value: 'FULL_TIME', label: 'Full-time' },
  { value: 'PART_TIME', label: 'Part-time' },
];

export const LIST_CHIP_CONFIGS: ChipConfig[] = [
  { key: 'selectedEmployeeIds' as ListFilterKey, label: 'Employee', icon: COLUMN_ICON.employee },
  { key: 'selectedProjectIds' as ListFilterKey, label: 'Projects', icon: COLUMN_ICON.projects },
  { key: 'selectedPmIds' as ListFilterKey, label: 'PM', icon: COLUMN_ICON.pm },
  { key: 'selectedFormats' as ListFilterKey, label: 'Format', icon: COLUMN_ICON.format },
];

export const SEARCH_PLACEHOLDER = 'Пошук за співробітником, проєктом або PM...';
