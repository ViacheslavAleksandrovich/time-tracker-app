import { useMemo } from 'react';

import { X } from 'lucide-react';

import type { TeamReportFilters, WeekInfo } from '@/modules/dashboard/types/team-report.types';
import {
  DEFAULT_RANGE_FILTER,
  DEFAULT_TEAM_REPORT_FILTERS,
  isRangeFilterActive,
} from '@/modules/dashboard/types/team-report.types';

import { COLUMN_ICON } from '../team-report-table/header-icons';
import { LIST_CHIP_CONFIGS } from './constants';
import type { FilterableColumn, ListFilterKey } from './types';
import { setRangeForColumn } from './utils';

interface FilterChipsProps {
  filters: TeamReportFilters;
  weeks: WeekInfo[];
  onFiltersChange: (filters: TeamReportFilters) => void;
}

export function FilterChips({ filters, weeks, onFiltersChange }: FilterChipsProps) {
  const activeListChips = LIST_CHIP_CONFIGS.filter(c => filters[c.key].length > 0);

  const activeRangeChips = useMemo(() => {
    const chips: { colKey: string; label: string; icon: React.ReactNode }[] = [];
    if (isRangeFilterActive(filters.totalRange)) {
      chips.push({ colKey: 'total', label: 'Total', icon: COLUMN_ICON.total });
    }
    if (isRangeFilterActive(filters.employedTimeRange)) {
      chips.push({
        colKey: 'employedTime',
        label: 'Employed Time %',
        icon: COLUMN_ICON.employedTime,
      });
    }
    if (isRangeFilterActive(filters.ptoHoursRange)) {
      chips.push({ colKey: 'ptoHours', label: 'PTO Hours', icon: COLUMN_ICON.ptoHours });
    }
    for (const [weekIndexStr, range] of Object.entries(filters.weekRanges)) {
      if (!isRangeFilterActive(range)) continue;
      const weekIndex = parseInt(weekIndexStr, 10);
      const weekInfo = weeks.find(w => w.index === weekIndex);
      chips.push({
        colKey: `week_${weekIndex}`,
        label: weekInfo ? `Week ${weekInfo.index}` : `Week ${weekIndex}`,
        icon: (
          <span className="flex size-4 shrink-0 items-center justify-center">
            <span className="size-1.5 rounded-full bg-[#F97316]" />
          </span>
        ),
      });
    }
    return chips;
  }, [filters, weeks]);

  const hasAnyChip = activeListChips.length > 0 || activeRangeChips.length > 0;

  if (!hasAnyChip) return null;

  function clearListChip(key: ListFilterKey) {
    onFiltersChange({ ...filters, [key]: [] });
  }

  function clearRangeChip(colKey: string) {
    onFiltersChange(setRangeForColumn(filters, colKey as FilterableColumn, DEFAULT_RANGE_FILTER));
  }

  function clearAllFilters() {
    onFiltersChange(DEFAULT_TEAM_REPORT_FILTERS);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {activeListChips.map(chip => (
        <span
          key={chip.key}
          className="font-onest border-border bg-muted text-foreground flex items-center gap-2 rounded-lg border px-3 py-1.75 text-[14px] font-medium"
        >
          {chip.icon}
          <span>
            {chip.label} <span>+{filters[chip.key].length}</span>
          </span>
          <button
            onClick={() => clearListChip(chip.key)}
            className="text-muted-foreground hover:text-foreground rounded-sm transition-colors"
            aria-label={`Clear ${chip.label} filter`}
          >
            <X className="size-3.5" />
          </button>
        </span>
      ))}
      {activeRangeChips.map(chip => (
        <span
          key={chip.colKey}
          className="font-onest border-border bg-muted text-foreground flex items-center gap-2 rounded-lg border px-3 py-1.75 text-[14px] font-medium"
        >
          {chip.icon}
          <span>{chip.label}</span>
          <button
            onClick={() => clearRangeChip(chip.colKey)}
            className="text-muted-foreground hover:text-foreground rounded-sm transition-colors"
            aria-label={`Clear ${chip.label} filter`}
          >
            <X className="size-3.5" />
          </button>
        </span>
      ))}
      <button
        onClick={clearAllFilters}
        className="font-onest text-muted-foreground hover:text-foreground ml-2 text-[14px] font-medium transition-colors"
      >
        Clear all
      </button>
    </div>
  );
}
