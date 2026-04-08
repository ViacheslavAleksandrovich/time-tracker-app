import { useMemo } from 'react';

import type { TeamReportFilters, WeekInfo } from '@/modules/dashboard/types/team-report.types';
import {
  DEFAULT_RANGE_FILTER,
  DEFAULT_TEAM_REPORT_FILTERS,
  isRangeFilterActive,
} from '@/modules/dashboard/types/team-report.types';
import { type FilterChip, FilterChipList } from '@/shared/components/base-filter-panel';

import { COLUMN_ICON } from '../team-report-table/header-icons';
import { LIST_CHIP_CONFIGS } from './constants';
import type { FilterableColumn } from './types';
import { setRangeForColumn } from './utils';

interface FilterChipsProps {
  filters: TeamReportFilters;
  weeks: WeekInfo[];
  onFiltersChange: (filters: TeamReportFilters) => void;
}

export function FilterChips({ filters, weeks, onFiltersChange }: FilterChipsProps) {
  const chips = useMemo(() => {
    const result: FilterChip[] = [];

    for (const cfg of LIST_CHIP_CONFIGS) {
      if (filters[cfg.key].length > 0) {
        result.push({
          key: cfg.key,
          label: `${cfg.label} +${filters[cfg.key].length}`,
          icon: cfg.icon,
          onRemove: () => onFiltersChange({ ...filters, [cfg.key]: [] }),
        });
      }
    }

    if (isRangeFilterActive(filters.totalRange)) {
      result.push({
        key: 'total',
        label: 'Total',
        icon: COLUMN_ICON.total,
        onRemove: () =>
          onFiltersChange(
            setRangeForColumn(filters, 'total' as FilterableColumn, DEFAULT_RANGE_FILTER)
          ),
      });
    }
    if (isRangeFilterActive(filters.employedTimeRange)) {
      result.push({
        key: 'employedTime',
        label: 'Employed Time %',
        icon: COLUMN_ICON.employedTime,
        onRemove: () =>
          onFiltersChange(
            setRangeForColumn(filters, 'employedTime' as FilterableColumn, DEFAULT_RANGE_FILTER)
          ),
      });
    }
    if (isRangeFilterActive(filters.ptoHoursRange)) {
      result.push({
        key: 'ptoHours',
        label: 'PTO Hours',
        icon: COLUMN_ICON.ptoHours,
        onRemove: () =>
          onFiltersChange(
            setRangeForColumn(filters, 'ptoHours' as FilterableColumn, DEFAULT_RANGE_FILTER)
          ),
      });
    }

    for (const [weekIndexStr, range] of Object.entries(filters.weekRanges)) {
      if (!isRangeFilterActive(range)) continue;
      const weekIndex = parseInt(weekIndexStr, 10);
      const weekInfo = weeks.find(w => w.index === weekIndex);
      result.push({
        key: `week_${weekIndex}`,
        label: weekInfo ? `Week ${weekInfo.index}` : `Week ${weekIndex}`,
        icon: (
          <span className="flex size-4 shrink-0 items-center justify-center">
            <span className="size-1.5 rounded-full bg-[#F97316]" />
          </span>
        ),
        onRemove: () =>
          onFiltersChange(
            setRangeForColumn(
              filters,
              `week_${weekIndex}` as FilterableColumn,
              DEFAULT_RANGE_FILTER
            )
          ),
      });
    }

    return result;
  }, [filters, weeks, onFiltersChange]);

  return (
    <FilterChipList chips={chips} onClearAll={() => onFiltersChange(DEFAULT_TEAM_REPORT_FILTERS)} />
  );
}
