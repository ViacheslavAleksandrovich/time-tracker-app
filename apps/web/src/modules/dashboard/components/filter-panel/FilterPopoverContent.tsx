import { useMemo, useState } from 'react';

import { Check } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@ui/avatar';

import { cn } from '@lib/utils';

import type {
  EmployeeRow,
  RangeFilter,
  TeamReportFilters,
  WeekInfo,
} from '@/modules/dashboard/types/team-report.types';
import { isRangeFilterActive } from '@/modules/dashboard/types/team-report.types';
import { getProjectColor } from '@/modules/dashboard/utils/project-colors';
import {
  EmptyRight,
  type FilterColumnDef,
  FilterPanelLayout,
  SelectableList,
} from '@/shared/components/base-filter-panel';
import { getInitials } from '@/shared/utils/format';

import { ProjectIcon } from '../ProjectIcon';
import { RangeFilterPanel } from './RangeFilterPanel';
import { STATIC_COLUMN_ICONS, WORK_FORMAT_OPTIONS } from './constants';
import type { FilterProject, FilterableColumn, ListFilterKey, StaticColumn } from './types';
import {
  buildColumnList,
  getColumnLabel,
  getRangeForColumn,
  getWeekIndexFromCol,
  isRangeColumn,
  isWeekColumn,
  setRangeForColumn,
} from './utils';

interface FilterPopoverContentProps {
  employees: EmployeeRow[];
  weeks: WeekInfo[];
  filters: TeamReportFilters;
  onFiltersChange: (filters: TeamReportFilters) => void;
}

export function FilterPopoverContent({
  employees,
  weeks,
  filters,
  onFiltersChange,
}: FilterPopoverContentProps) {
  const [rightSearch, setRightSearch] = useState('');

  const allColumns = useMemo(() => buildColumnList(weeks), [weeks]);

  const allProjects = useMemo(() => {
    const map = new Map<string, FilterProject>();
    let index = 0;
    for (const emp of employees) {
      for (const proj of emp.projects) {
        if (!map.has(proj.projectId)) {
          map.set(proj.projectId, {
            id: proj.projectId,
            name: proj.projectName,
            emoji: proj.projectEmoji,
            avatarUrl: proj.projectAvatarUrl,
            color: getProjectColor(index++),
          });
        }
      }
    }
    return Array.from(map.values());
  }, [employees]);

  const allPms = useMemo(() => {
    const map = new Map<string, { id: string; name: string | null; avatarUrl: string | null }>();
    for (const emp of employees) {
      for (const proj of emp.projects) {
        if (proj.pm && !map.has(proj.pm.id)) map.set(proj.pm.id, proj.pm);
      }
    }
    return Array.from(map.values());
  }, [employees]);

  const searchLower = rightSearch.toLowerCase();

  const filteredEmployees = useMemo(
    () => employees.filter(emp => emp.name?.toLowerCase().includes(searchLower)),
    [employees, searchLower]
  );
  const filteredProjects = useMemo(
    () => allProjects.filter(p => p.name.toLowerCase().includes(searchLower)),
    [allProjects, searchLower]
  );
  const filteredPms = useMemo(
    () => allPms.filter(pm => pm.name?.toLowerCase().includes(searchLower)),
    [allPms, searchLower]
  );

  function toggleList(key: ListFilterKey, id: string) {
    const current = filters[key];
    const set = new Set(current);
    if (set.has(id)) {
      set.delete(id);
    } else {
      set.add(id);
    }
    onFiltersChange({ ...filters, [key]: Array.from(set) });
  }

  function getColumnHasFilter(col: FilterableColumn): boolean {
    if (isRangeColumn(col)) return isRangeFilterActive(getRangeForColumn(filters, col));
    if (col === 'employee') return filters.selectedEmployeeIds.length > 0;
    if (col === 'projects') return filters.selectedProjectIds.length > 0;
    if (col === 'pm') return filters.selectedPmIds.length > 0;
    if (col === 'format') return filters.selectedFormats.length > 0;
    return false;
  }

  function getColumnFilterCount(col: FilterableColumn): number {
    if (col === 'employee') return filters.selectedEmployeeIds.length;
    if (col === 'projects') return filters.selectedProjectIds.length;
    if (col === 'pm') return filters.selectedPmIds.length;
    if (col === 'format') return filters.selectedFormats.length;
    return 0;
  }

  function getColumnIcon(col: FilterableColumn): React.ReactNode {
    if (isWeekColumn(col)) {
      const rangeActive = isRangeFilterActive(getRangeForColumn(filters, col));
      return (
        <span className="flex size-4 shrink-0 items-center justify-center">
          <span
            className={cn('size-1.5 rounded-full', rangeActive ? 'bg-foreground' : 'bg-[#F97316]')}
          />
        </span>
      );
    }
    return STATIC_COLUMN_ICONS[col as StaticColumn];
  }

  const columns: FilterColumnDef[] = useMemo(
    () =>
      allColumns.map(col => ({
        id: col,
        label: getColumnLabel(col, weeks),
        icon: getColumnIcon(col),
        hasFilter: getColumnHasFilter(col),
        filterCount: getColumnFilterCount(col),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allColumns, filters, weeks]
  );

  return (
    <FilterPanelLayout columns={columns}>
      {activeId => {
        const activeColumn = activeId as FilterableColumn;
        const rangeOptions = (() => {
          const valuesSet = new Set<number>();
          const totalMonthHours = weeks.reduce((s, w) => s + w.workingHours, 0);
          for (const emp of employees) {
            if (activeColumn === 'total') {
              valuesSet.add(Math.round(emp.totalHours));
            } else if (activeColumn === 'ptoHours') {
              valuesSet.add(Math.round(emp.ptoHours));
            } else if (activeColumn === 'employedTime') {
              const pct =
                totalMonthHours > 0 ? Math.round((emp.totalHours / totalMonthHours) * 100) : 0;
              valuesSet.add(pct);
            } else if (isWeekColumn(activeColumn)) {
              const weekIndex = getWeekIndexFromCol(activeColumn);
              for (const proj of emp.projects) {
                const hours = Math.round(proj.weekHours[weekIndex] ?? 0);
                if (hours > 0) valuesSet.add(hours);
              }
            }
          }
          return Array.from(valuesSet).sort((a, b) => a - b);
        })();

        const activeRange = getRangeForColumn(filters, activeColumn);

        function handleRangeChange(boundary: 'min' | 'max', value: number | null) {
          const current = getRangeForColumn(filters, activeColumn);
          const next: RangeFilter = { ...current, [boundary]: value };
          onFiltersChange(setRangeForColumn(filters, activeColumn, next));
        }

        const selectedEmployeeSet = new Set(filters.selectedEmployeeIds);
        const selectedProjectSet = new Set(filters.selectedProjectIds);
        const selectedPmSet = new Set(filters.selectedPmIds);
        const selectedFormatSet = new Set(filters.selectedFormats);

        if (activeColumn === 'employee') {
          return (
            <SelectableList searchValue={rightSearch} onSearchChange={setRightSearch}>
              {filteredEmployees.map(emp => (
                <button
                  key={emp.userId}
                  onClick={() => toggleList('selectedEmployeeIds', emp.userId)}
                  className={cn(
                    'font-onest text-muted-foreground hover:bg-muted flex h-8.5 w-full items-center gap-2 rounded-[6px] px-3 py-2 text-left text-[14px] leading-4.5 font-medium transition-colors',
                    selectedEmployeeSet.has(emp.userId) && 'bg-muted'
                  )}
                >
                  <Avatar size="sm">
                    <AvatarImage src={emp.avatarUrl ?? undefined} alt={emp.name ?? ''} />
                    <AvatarFallback className="text-[10px]">{getInitials(emp.name)}</AvatarFallback>
                  </Avatar>
                  <span className="flex-1 truncate">{emp.name ?? '—'}</span>
                  {selectedEmployeeSet.has(emp.userId) && (
                    <Check className="text-foreground size-3.5 shrink-0" />
                  )}
                </button>
              ))}
              {filteredEmployees.length === 0 && <EmptyRight text="Nobody found :(" />}
            </SelectableList>
          );
        }

        if (activeColumn === 'projects') {
          return (
            <SelectableList searchValue={rightSearch} onSearchChange={setRightSearch}>
              {filteredProjects.map(proj => (
                <button
                  key={proj.id}
                  onClick={() => toggleList('selectedProjectIds', proj.id)}
                  className={cn(
                    'font-onest text-muted-foreground hover:bg-muted flex h-8.5 w-full items-center gap-2 rounded-[6px] px-3 py-2 text-left text-[14px] leading-4.5 font-medium transition-colors',
                    selectedProjectSet.has(proj.id) && 'bg-muted'
                  )}
                >
                  <ProjectIcon avatarUrl={proj.avatarUrl} emoji={proj.emoji} color={proj.color} />
                  <span className="flex-1 truncate">{proj.name}</span>
                  {selectedProjectSet.has(proj.id) && (
                    <Check className="text-foreground size-3.5 shrink-0" />
                  )}
                </button>
              ))}
              {filteredProjects.length === 0 && <EmptyRight text="No projects found :(" />}
            </SelectableList>
          );
        }

        if (activeColumn === 'pm') {
          return (
            <SelectableList searchValue={rightSearch} onSearchChange={setRightSearch}>
              {filteredPms.map(pm => (
                <button
                  key={pm.id}
                  onClick={() => toggleList('selectedPmIds', pm.id)}
                  className={cn(
                    'font-onest text-muted-foreground hover:bg-muted flex h-8.5 w-full items-center gap-2 rounded-[6px] px-3 py-2 text-left text-[14px] leading-4.5 font-medium transition-colors',
                    selectedPmSet.has(pm.id) && 'bg-muted'
                  )}
                >
                  <Avatar size="sm">
                    <AvatarImage src={pm.avatarUrl ?? undefined} alt={pm.name ?? ''} />
                    <AvatarFallback className="text-[10px]">{getInitials(pm.name)}</AvatarFallback>
                  </Avatar>
                  <span className="flex-1 truncate">{pm.name ?? '—'}</span>
                  {selectedPmSet.has(pm.id) && (
                    <Check className="text-foreground size-3.5 shrink-0" />
                  )}
                </button>
              ))}
              {filteredPms.length === 0 && <EmptyRight text="Nobody found :(" />}
            </SelectableList>
          );
        }

        if (activeColumn === 'format') {
          return (
            <div className="flex flex-col gap-1 overflow-y-auto">
              {WORK_FORMAT_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => toggleList('selectedFormats', opt.value)}
                  className={cn(
                    'font-onest text-muted-foreground hover:bg-muted flex h-8.5 w-full items-center gap-2 rounded-[6px] px-3 py-2 text-left text-[14px] leading-4.5 font-medium transition-colors',
                    selectedFormatSet.has(opt.value) && 'bg-muted'
                  )}
                >
                  <span className="flex-1">{opt.label}</span>
                  {selectedFormatSet.has(opt.value) && (
                    <Check className="text-foreground size-3.5 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          );
        }

        if (isRangeColumn(activeColumn)) {
          return (
            <RangeFilterPanel
              key={activeColumn}
              range={activeRange}
              options={rangeOptions}
              onChange={handleRangeChange}
            />
          );
        }

        return (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-muted-foreground/40 text-[13px]">
              No filters available for {getColumnLabel(activeColumn, weeks)}
            </p>
          </div>
        );
      }}
    </FilterPanelLayout>
  );
}
