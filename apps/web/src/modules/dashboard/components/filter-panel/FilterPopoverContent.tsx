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
import { getInitials } from '@/shared/utils/format';

import { ProjectIcon } from '../ProjectIcon';
import { RangeFilterPanel } from './RangeFilterPanel';
import { EmptyRight, SelectableList } from './SelectableList';
import { LIST_FILTERABLE_COLS, STATIC_COLUMN_ICONS, WORK_FORMAT_OPTIONS } from './constants';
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
  isMobile?: boolean;
}

export function FilterPopoverContent({
  employees,
  weeks,
  filters,
  onFiltersChange,
  isMobile = false,
}: FilterPopoverContentProps) {
  const [activeColumn, setActiveColumn] = useState<FilterableColumn>('employee');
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

  const rangeOptions = useMemo(() => {
    const valuesSet = new Set<number>();
    const totalMonthHours = weeks.reduce((s, w) => s + w.workingHours, 0);
    for (const emp of employees) {
      if (activeColumn === 'total') {
        valuesSet.add(Math.round(emp.totalHours));
      } else if (activeColumn === 'ptoHours') {
        valuesSet.add(Math.round(emp.ptoHours));
      } else if (activeColumn === 'employedTime') {
        const pct = totalMonthHours > 0 ? Math.round((emp.totalHours / totalMonthHours) * 100) : 0;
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
  }, [employees, activeColumn, weeks]);

  const selectedEmployeeSet = useMemo(
    () => new Set(filters.selectedEmployeeIds),
    [filters.selectedEmployeeIds]
  );
  const selectedProjectSet = useMemo(
    () => new Set(filters.selectedProjectIds),
    [filters.selectedProjectIds]
  );
  const selectedPmSet = useMemo(() => new Set(filters.selectedPmIds), [filters.selectedPmIds]);
  const selectedFormatSet = useMemo(
    () => new Set(filters.selectedFormats),
    [filters.selectedFormats]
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

  function handleColumnClick(col: FilterableColumn) {
    setActiveColumn(col);
    setRightSearch('');
  }

  function handleRangeChange(boundary: 'min' | 'max', value: number | null) {
    const current = getRangeForColumn(filters, activeColumn);
    const next: RangeFilter = { ...current, [boundary]: value };
    onFiltersChange(setRangeForColumn(filters, activeColumn, next));
  }

  const activeRange = getRangeForColumn(filters, activeColumn);

  const rightContent = (
    <>
      {activeColumn === 'employee' && (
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
      )}

      {activeColumn === 'projects' && (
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
      )}

      {activeColumn === 'pm' && (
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
              {selectedPmSet.has(pm.id) && <Check className="text-foreground size-3.5 shrink-0" />}
            </button>
          ))}
          {filteredPms.length === 0 && <EmptyRight text="Nobody found :(" />}
        </SelectableList>
      )}

      {activeColumn === 'format' && (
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
      )}

      {isRangeColumn(activeColumn) && (
        <RangeFilterPanel
          key={activeColumn}
          range={activeRange}
          options={rangeOptions}
          onChange={handleRangeChange}
        />
      )}

      {activeColumn !== 'pm' &&
        activeColumn !== 'employee' &&
        activeColumn !== 'projects' &&
        activeColumn !== 'format' &&
        !isRangeColumn(activeColumn) && (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-muted-foreground/40 text-[13px]">
              No filters available for {getColumnLabel(activeColumn, weeks)}
            </p>
          </div>
        )}
    </>
  );

  if (isMobile) {
    return (
      <div className="flex h-full flex-col overflow-hidden">
        <div className="scrollbar-none border-border flex shrink-0 gap-1 overflow-x-auto border-b px-3 py-2">
          {allColumns.map(col => {
            const isActive = activeColumn === col;
            const rangeActive =
              isRangeColumn(col) && isRangeFilterActive(getRangeForColumn(filters, col));
            const listKey: ListFilterKey | null =
              col === 'employee'
                ? 'selectedEmployeeIds'
                : col === 'projects'
                  ? 'selectedProjectIds'
                  : col === 'pm'
                    ? 'selectedPmIds'
                    : col === 'format'
                      ? 'selectedFormats'
                      : null;
            const listCount = listKey ? filters[listKey].length : 0;
            const isActiveFilter = rangeActive || listCount > 0;

            return (
              <button
                key={col}
                onClick={() => handleColumnClick(col)}
                className={cn(
                  'font-onest flex h-8 shrink-0 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium whitespace-nowrap transition-colors',
                  isActive
                    ? 'bg-foreground text-background'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                )}
              >
                {isWeekColumn(col) ? (
                  <span
                    className={cn(
                      'size-1.5 rounded-full',
                      rangeActive
                        ? isActive
                          ? 'bg-background'
                          : 'bg-foreground'
                        : isActive
                          ? 'bg-background/60'
                          : 'bg-[#F97316]'
                    )}
                  />
                ) : (
                  !isWeekColumn(col) && STATIC_COLUMN_ICONS[col as StaticColumn]
                )}
                <span>{getColumnLabel(col, weeks)}</span>
                {isActiveFilter && (
                  <span
                    className={cn(
                      'flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold',
                      isActive ? 'bg-background text-foreground' : 'bg-foreground text-background'
                    )}
                  >
                    {rangeActive ? '•' : listCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">{rightContent}</div>
      </div>
    );
  }

  return (
    <div className="flex max-h-[min(476px,80dvh)]">
      <div className="border-border bg-popover flex w-60 shrink-0 flex-col gap-1 overflow-y-auto rounded-l-2xl border-r px-2 py-3">
        {allColumns.map(col => {
          const isWeek = isWeekColumn(col);
          const isActive = activeColumn === col;
          const hasListFilter = !isWeek && LIST_FILTERABLE_COLS.has(col as StaticColumn);
          const hasRangeFilter = isRangeColumn(col);
          const rangeActive =
            isRangeColumn(col) && isRangeFilterActive(getRangeForColumn(filters, col));

          return (
            <button
              key={col}
              onClick={() => handleColumnClick(col)}
              className={cn(
                'font-onest text-muted-foreground hover:bg-muted flex h-8.5 items-center gap-2 rounded-[6px] px-3 text-left text-[14px] leading-4.5 font-medium transition-colors',
                isActive && 'bg-muted text-foreground'
              )}
            >
              {isWeek ? (
                <span className="flex size-4 shrink-0 items-center justify-center">
                  <span
                    className={cn(
                      'size-1.5 rounded-full',
                      rangeActive ? 'bg-foreground' : 'bg-[#F97316]'
                    )}
                  />
                </span>
              ) : (
                STATIC_COLUMN_ICONS[col as StaticColumn]
              )}
              <span className="flex-1 truncate">{getColumnLabel(col, weeks)}</span>
              {rangeActive && <span className="bg-foreground size-1.5 shrink-0 rounded-full" />}
              {(hasListFilter || hasRangeFilter || col === 'format') && isActive && (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0">
                  <path
                    d="M6 4l4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>
          );
        })}
      </div>

      <div className="bg-popover flex w-60 min-w-0 flex-col gap-3 overflow-hidden rounded-r-2xl px-2 py-3">
        {rightContent}
      </div>
    </div>
  );
}
