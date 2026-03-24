import {
  DEFAULT_RANGE_FILTER,
  type RangeFilter,
  type TeamReportFilters,
  type WeekInfo,
  isRangeFilterActive,
} from '@/modules/dashboard/types/team-report.types';

import type { FilterableColumn, StaticColumn, WeekColumn } from './types';

export function isWeekColumn(col: FilterableColumn): col is WeekColumn {
  return (col as string).startsWith('week_');
}

export function getWeekIndexFromCol(col: WeekColumn): number {
  return parseInt(col.replace('week_', ''), 10);
}

export function isRangeColumn(col: FilterableColumn): boolean {
  const RANGE_FILTERABLE_COLS = new Set<StaticColumn>(['total', 'employedTime', 'ptoHours']);
  return isWeekColumn(col) || RANGE_FILTERABLE_COLS.has(col as StaticColumn);
}

export function getColumnLabel(col: FilterableColumn, weeks: WeekInfo[]): string {
  const STATIC_COLUMN_LABELS: Record<StaticColumn, string> = {
    employee: 'Employee',
    projects: 'Projects',
    total: 'Total',
    employedTime: 'Employed Time %',
    ptoHours: 'PTO Hours',
    pm: 'PM',
    format: 'Format',
  };
  if (col in STATIC_COLUMN_LABELS) return STATIC_COLUMN_LABELS[col as StaticColumn];
  const index = parseInt((col as WeekColumn).replace('week_', ''), 10);
  const weekInfo = weeks.find(w => w.index === index);
  return weekInfo ? `Week ${weekInfo.index}` : `Week ${index}`;
}

export function buildColumnList(weeks: WeekInfo[]): FilterableColumn[] {
  const STATIC_COLUMNS_BEFORE_WEEKS: StaticColumn[] = ['employee', 'projects'];
  const STATIC_COLUMNS_AFTER_WEEKS: StaticColumn[] = [
    'total',
    'employedTime',
    'ptoHours',
    'pm',
    'format',
  ];
  const weekCols: WeekColumn[] = weeks.map(w => `week_${w.index}` as WeekColumn);
  return [...STATIC_COLUMNS_BEFORE_WEEKS, ...weekCols, ...STATIC_COLUMNS_AFTER_WEEKS];
}

export function getRangeForColumn(filters: TeamReportFilters, col: FilterableColumn): RangeFilter {
  if (isWeekColumn(col)) {
    return filters.weekRanges[getWeekIndexFromCol(col)] ?? DEFAULT_RANGE_FILTER;
  }
  if (col === 'total') return filters.totalRange;
  if (col === 'employedTime') return filters.employedTimeRange;
  if (col === 'ptoHours') return filters.ptoHoursRange;
  return DEFAULT_RANGE_FILTER;
}

export function setRangeForColumn(
  filters: TeamReportFilters,
  col: FilterableColumn,
  range: RangeFilter
): TeamReportFilters {
  if (isWeekColumn(col)) {
    const weekIndex = getWeekIndexFromCol(col);
    const next = { ...filters.weekRanges };
    if (!isRangeFilterActive(range)) {
      delete next[weekIndex];
    } else {
      next[weekIndex] = range;
    }
    return { ...filters, weekRanges: next };
  }
  if (col === 'total') return { ...filters, totalRange: range };
  if (col === 'employedTime') return { ...filters, employedTimeRange: range };
  if (col === 'ptoHours') return { ...filters, ptoHoursRange: range };
  return filters;
}
