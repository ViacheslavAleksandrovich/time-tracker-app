import { useEffect, useMemo, useState } from 'react';

import { ArrowUpDown, Check, Filter, Search, X } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@ui/avatar';
import { Popover, PopoverContent, PopoverTrigger } from '@ui/popover';

import { cn } from '@lib/utils';

import { COLUMN_ICON } from '@/modules/dashboard/components/team-report-table/header-icons';
import type {
  EmployeeRow,
  RangeFilter,
  WeekInfo,
} from '@/modules/dashboard/types/team-report.types';
import {
  DEFAULT_RANGE_FILTER,
  DEFAULT_TEAM_REPORT_FILTERS,
  type TeamReportFilters,
  isRangeFilterActive,
} from '@/modules/dashboard/types/team-report.types';
import { getProjectColor } from '@/modules/dashboard/utils/project-colors';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { getInitials } from '@/shared/utils/format';

import { ProjectIcon } from './ProjectIcon';

type StaticColumn =
  | 'employee'
  | 'projects'
  | 'total'
  | 'employedTime'
  | 'ptoHours'
  | 'pm'
  | 'format';
type WeekColumn = `week_${number}`;
export type FilterableColumn = StaticColumn | WeekColumn;

const STATIC_COLUMN_LABELS: Record<StaticColumn, string> = {
  employee: 'Employee',
  projects: 'Projects',
  total: 'Total',
  employedTime: 'Employed Time %',
  ptoHours: 'PTO Hours',
  pm: 'PM',
  format: 'Format',
};

const STATIC_COLUMNS_BEFORE_WEEKS: StaticColumn[] = ['employee', 'projects'];
const STATIC_COLUMNS_AFTER_WEEKS: StaticColumn[] = [
  'total',
  'employedTime',
  'ptoHours',
  'pm',
  'format',
];

const LIST_FILTERABLE_COLS = new Set<StaticColumn>(['employee', 'projects', 'pm']);
const RANGE_FILTERABLE_COLS = new Set<StaticColumn>(['total', 'employedTime', 'ptoHours']);

const STATIC_COLUMN_ICONS: Record<StaticColumn, React.ReactNode> = {
  employee: COLUMN_ICON.employee,
  projects: COLUMN_ICON.projects,
  total: COLUMN_ICON.total,
  employedTime: COLUMN_ICON.employedTime,
  ptoHours: COLUMN_ICON.ptoHours,
  pm: COLUMN_ICON.pm,
  format: COLUMN_ICON.format,
};

const WORK_FORMAT_OPTIONS = [
  { value: 'FULL_TIME', label: 'Full-time' },
  { value: 'PART_TIME', label: 'Part-time' },
];

function buildColumnList(weeks: WeekInfo[]): FilterableColumn[] {
  const weekCols: WeekColumn[] = weeks.map(w => `week_${w.index}` as WeekColumn);
  return [...STATIC_COLUMNS_BEFORE_WEEKS, ...weekCols, ...STATIC_COLUMNS_AFTER_WEEKS];
}

function getColumnLabel(col: FilterableColumn, weeks: WeekInfo[]): string {
  if (col in STATIC_COLUMN_LABELS) return STATIC_COLUMN_LABELS[col as StaticColumn];
  const index = parseInt((col as WeekColumn).replace('week_', ''), 10);
  const weekInfo = weeks.find(w => w.index === index);
  return weekInfo ? `Week ${weekInfo.index}` : `Week ${index}`;
}

function isWeekColumn(col: FilterableColumn): col is WeekColumn {
  return (col as string).startsWith('week_');
}

function isRangeColumn(col: FilterableColumn): boolean {
  return isWeekColumn(col) || RANGE_FILTERABLE_COLS.has(col as StaticColumn);
}

function getWeekIndexFromCol(col: WeekColumn): number {
  return parseInt(col.replace('week_', ''), 10);
}

function getRangeForColumn(filters: TeamReportFilters, col: FilterableColumn): RangeFilter {
  if (isWeekColumn(col)) {
    return filters.weekRanges[getWeekIndexFromCol(col)] ?? DEFAULT_RANGE_FILTER;
  }
  if (col === 'total') return filters.totalRange;
  if (col === 'employedTime') return filters.employedTimeRange;
  if (col === 'ptoHours') return filters.ptoHoursRange;
  return DEFAULT_RANGE_FILTER;
}

function setRangeForColumn(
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

export {
  DEFAULT_TEAM_REPORT_FILTERS,
  type TeamReportFilters,
} from '@/modules/dashboard/types/team-report.types';

interface FilterProject {
  id: string;
  name: string;
  emoji: string | null;
  avatarUrl: string | null;
  color: string;
}

type ListFilterKey = keyof Pick<
  TeamReportFilters,
  'selectedEmployeeIds' | 'selectedProjectIds' | 'selectedPmIds' | 'selectedFormats'
>;

interface ChipConfig {
  key: ListFilterKey;
  label: string;
  icon: React.ReactNode;
}

const LIST_CHIP_CONFIGS: ChipConfig[] = [
  { key: 'selectedEmployeeIds', label: 'Employee', icon: COLUMN_ICON.employee },
  { key: 'selectedProjectIds', label: 'Projects', icon: COLUMN_ICON.projects },
  { key: 'selectedPmIds', label: 'PM', icon: COLUMN_ICON.pm },
  { key: 'selectedFormats', label: 'Format', icon: COLUMN_ICON.format },
];

interface TeamReportFilterPanelProps {
  employees: EmployeeRow[];
  weeks: WeekInfo[];
  filters: TeamReportFilters;
  onFiltersChange: (filters: TeamReportFilters) => void;
  onSearchChange: (value: string) => void;
  hasSorting?: boolean;
  onResetSorting?: () => void;
}

export function TeamReportFilterPanel({
  employees,
  weeks,
  filters,
  onFiltersChange,
  onSearchChange,
  hasSorting = false,
  onResetSorting,
}: TeamReportFilterPanelProps) {
  const [open, setOpen] = useState(false);
  const [activeColumn, setActiveColumn] = useState<FilterableColumn>('employee');
  const [rightSearch, setRightSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const debouncedSearch = useDebounce(searchInput);

  useEffect(() => {
    onSearchChange(debouncedSearch);
  }, [debouncedSearch, onSearchChange]);

  const listFilterCount =
    filters.selectedEmployeeIds.length +
    filters.selectedProjectIds.length +
    filters.selectedPmIds.length +
    filters.selectedFormats.length;

  const activeWeekRangeCount = Object.values(filters.weekRanges).filter(isRangeFilterActive).length;
  const activeRangeCount =
    activeWeekRangeCount +
    (isRangeFilterActive(filters.totalRange) ? 1 : 0) +
    (isRangeFilterActive(filters.employedTimeRange) ? 1 : 0) +
    (isRangeFilterActive(filters.ptoHoursRange) ? 1 : 0);

  const activeFilterCount = listFilterCount + activeRangeCount;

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

  function clearListChip(key: ListFilterKey) {
    onFiltersChange({ ...filters, [key]: [] });
  }

  function clearRangeChip(colKey: string) {
    const col = colKey as FilterableColumn;
    onFiltersChange(setRangeForColumn(filters, col, DEFAULT_RANGE_FILTER));
  }

  function clearAllFilters() {
    onFiltersChange(DEFAULT_TEAM_REPORT_FILTERS);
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

  const allColumns = useMemo(() => buildColumnList(weeks), [weeks]);

  const activeRange = getRangeForColumn(filters, activeColumn);

  const rangeOptions = useMemo(() => {
    const valuesSet = new Set<number>();

    for (const emp of employees) {
      if (activeColumn === 'total') {
        valuesSet.add(Math.round(emp.totalHours));
      } else if (activeColumn === 'ptoHours') {
        valuesSet.add(Math.round(emp.ptoHours));
      } else if (activeColumn === 'employedTime') {
        const totalMonthHours = weeks.reduce((s, w) => s + w.workingHours, 0);
        const pct = totalMonthHours > 0 ? Math.round((emp.totalHours / totalMonthHours) * 100) : 0;
        valuesSet.add(pct);
      } else if (isWeekColumn(activeColumn)) {
        const weekIndex = getWeekIndexFromCol(activeColumn);
        for (const proj of emp.projects) {
          valuesSet.add(Math.round(proj.weekHours[weekIndex] ?? 0));
        }
      }
    }

    return Array.from(valuesSet).sort((a, b) => a - b);
  }, [employees, activeColumn, weeks]);

  const hasAnyChip = activeListChips.length > 0 || activeRangeChips.length > 0;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E2E2E2] bg-white transition-colors hover:bg-[#F9FAFB]',
                activeFilterCount > 0 && 'bg-[#F9FAFB]'
              )}
            >
              <Filter
                className={cn(
                  'size-4 shrink-0 transition-colors',
                  activeFilterCount > 0 ? 'text-[#6F6F6F]' : 'text-black'
                )}
              />
            </button>
          </PopoverTrigger>

          <PopoverContent
            align="start"
            sideOffset={6}
            className="w-[min(480px,calc(100vw-32px))] overflow-hidden rounded-[12px] border border-[#E2E2E2] p-0 shadow-lg"
          >
            <div className="flex max-h-[min(476px,80dvh)]">
              {/* Left column */}
              <div className="flex w-[240px] shrink-0 flex-col gap-1 overflow-y-auto rounded-l-[12px] border-r border-[#E2E2E2] bg-white px-2 py-3">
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
                        'font-onest flex h-[34px] items-center gap-2 rounded-[6px] px-3 text-left text-[14px] leading-[18px] font-medium text-[#686868] transition-colors hover:bg-[#F7F7F7]',
                        isActive && 'bg-[#F7F7F7] text-[#1F1F1F]'
                      )}
                    >
                      {isWeek ? (
                        <span className="flex size-4 shrink-0 items-center justify-center">
                          <span
                            className={cn(
                              'size-1.5 rounded-full',
                              rangeActive ? 'bg-[#1F1F1F]' : 'bg-[#F97316]'
                            )}
                          />
                        </span>
                      ) : (
                        STATIC_COLUMN_ICONS[col as StaticColumn]
                      )}
                      <span className="flex-1 truncate">{getColumnLabel(col, weeks)}</span>
                      {rangeActive && (
                        <span className="size-1.5 shrink-0 rounded-full bg-[#1F1F1F]" />
                      )}
                      {(hasListFilter || hasRangeFilter || col === 'format') && isActive && (
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          className="shrink-0"
                        >
                          <path
                            d="M6 4l4 4-4 4"
                            stroke="#1F1F1F"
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

              {/* Right column */}
              <div className="flex w-60 min-w-0 flex-col gap-3 overflow-hidden rounded-r-[12px] bg-white px-2 py-3">
                {activeColumn === 'employee' && (
                  <SelectableList searchValue={rightSearch} onSearchChange={setRightSearch}>
                    {filteredEmployees.map(emp => (
                      <button
                        key={emp.userId}
                        onClick={() => toggleList('selectedEmployeeIds', emp.userId)}
                        className={cn(
                          'font-onest flex h-[34px] w-full items-center gap-2 rounded-[6px] px-3 py-2 text-left text-[14px] leading-[18px] font-medium text-[#686868] transition-colors hover:bg-[#F7F7F7]',
                          selectedEmployeeSet.has(emp.userId) && 'bg-[#F7F7F7]'
                        )}
                      >
                        <Avatar size="sm">
                          <AvatarImage src={emp.avatarUrl ?? undefined} alt={emp.name ?? ''} />
                          <AvatarFallback className="text-[10px]">
                            {getInitials(emp.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="flex-1 truncate">{emp.name ?? '—'}</span>
                        {selectedEmployeeSet.has(emp.userId) && (
                          <Check className="size-3.5 shrink-0 text-[#1F1F1F]" />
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
                          'font-onest flex h-[34px] w-full items-center gap-2 rounded-[6px] px-3 py-2 text-left text-[14px] leading-[18px] font-medium text-[#686868] transition-colors hover:bg-[#F7F7F7]',
                          selectedProjectSet.has(proj.id) && 'bg-[#F7F7F7]'
                        )}
                      >
                        <ProjectIcon
                          avatarUrl={proj.avatarUrl}
                          emoji={proj.emoji}
                          color={proj.color}
                        />
                        <span className="flex-1 truncate">{proj.name}</span>
                        {selectedProjectSet.has(proj.id) && (
                          <Check className="size-3.5 shrink-0 text-[#1F1F1F]" />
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
                          'font-onest flex h-[34px] w-full items-center gap-2 rounded-[6px] px-3 py-2 text-left text-[14px] leading-[18px] font-medium text-[#686868] transition-colors hover:bg-[#F7F7F7]',
                          selectedPmSet.has(pm.id) && 'bg-[#F7F7F7]'
                        )}
                      >
                        <Avatar size="sm">
                          <AvatarImage src={pm.avatarUrl ?? undefined} alt={pm.name ?? ''} />
                          <AvatarFallback className="text-[10px]">
                            {getInitials(pm.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="flex-1 truncate">{pm.name ?? '—'}</span>
                        {selectedPmSet.has(pm.id) && (
                          <Check className="size-3.5 shrink-0 text-[#1F1F1F]" />
                        )}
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
                          'font-onest flex h-[34px] w-full items-center gap-2 rounded-[6px] px-3 py-2 text-left text-[14px] leading-[18px] font-medium text-[#686868] transition-colors hover:bg-[#F7F7F7]',
                          selectedFormatSet.has(opt.value) && 'bg-[#F7F7F7]'
                        )}
                      >
                        <span className="flex-1">{opt.label}</span>
                        {selectedFormatSet.has(opt.value) && (
                          <Check className="size-3.5 shrink-0 text-[#1F1F1F]" />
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

                {activeColumn === 'pm' ||
                activeColumn === 'employee' ||
                activeColumn === 'projects' ||
                activeColumn === 'format' ||
                isRangeColumn(activeColumn) ? null : (
                  <div className="flex flex-1 items-center justify-center">
                    <p className="text-[13px] text-[#0A0A0A]/40">
                      No filters available for {getColumnLabel(activeColumn, weeks)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {hasSorting && (
          <button
            onClick={onResetSorting}
            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E2E2E2] bg-white transition-colors hover:bg-[#F9FAFB]"
            title="Reset sorting"
          >
            <ArrowUpDown className="size-3.5 shrink-0 text-[#1F1F1F]" />
            <X className="absolute top-0.5 right-0.5 size-3 shrink-0 rounded-full bg-white text-[#6F6F6F]" />
          </button>
        )}

        <div className="flex h-9 min-w-[216px] items-center gap-2 rounded-[6px] border border-[#E0E1E2] bg-white px-3 py-2.5 sm:w-126.25">
          <Search className="size-4 shrink-0 text-[#686868]" />
          <input
            type="text"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="Search by employee, project or PM…"
            className="font-onest min-w-0 flex-1 bg-transparent text-[14px] leading-6 font-normal text-[#686868] placeholder:text-[#686868] focus:outline-none"
          />
          {searchInput && (
            <button
              onClick={() => setSearchInput('')}
              className="shrink-0 text-[#686868] transition-colors hover:text-[#1F1F1F]"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>

      {hasAnyChip && (
        <div className="flex flex-wrap items-center gap-2">
          {activeListChips.map(chip => (
            <span
              key={chip.key}
              className="font-onest flex items-center gap-2 rounded-lg border border-[#E0E1E2] bg-[#F7F7F7] px-3 py-[7px] text-[14px] font-medium text-[#1F1F1F]"
            >
              {chip.icon}
              <span>
                {chip.label} <span>+{filters[chip.key].length}</span>
              </span>
              <button
                onClick={() => clearListChip(chip.key)}
                className="rounded-sm text-[#6F6F6F] transition-colors hover:text-[#1F1F1F]"
                aria-label={`Clear ${chip.label} filter`}
              >
                <X className="size-3.5" />
              </button>
            </span>
          ))}
          {activeRangeChips.map(chip => (
            <span
              key={chip.colKey}
              className="font-onest flex items-center gap-2 rounded-lg border border-[#E0E1E2] bg-[#F7F7F7] px-3 py-[7px] text-[14px] font-medium text-[#1F1F1F]"
            >
              {chip.icon}
              <span>{chip.label}</span>
              <button
                onClick={() => clearRangeChip(chip.colKey)}
                className="rounded-sm text-[#6F6F6F] transition-colors hover:text-[#1F1F1F]"
                aria-label={`Clear ${chip.label} filter`}
              >
                <X className="size-3.5" />
              </button>
            </span>
          ))}
          <button
            onClick={clearAllFilters}
            className="font-onest ml-2 text-[14px] font-medium text-[#6F6F6F] transition-colors hover:text-[#1F1F1F]"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}

interface RangeFilterPanelProps {
  range: RangeFilter;
  options: number[];
  onChange: (boundary: 'min' | 'max', value: number | null) => void;
}

function RangeFilterPanel({ range, options, onChange }: RangeFilterPanelProps) {
  const [activeBoundary, setActiveBoundary] = useState<'min' | 'max'>('min');

  function handleBoundaryClick(boundary: 'min' | 'max') {
    setActiveBoundary(boundary);
  }

  function handleValueSelect(value: number) {
    const current = activeBoundary === 'min' ? range.min : range.max;
    onChange(activeBoundary, current === value ? null : value);
  }

  const minLabel = range.min !== null ? String(range.min) : 'Min';
  const maxLabel = range.max !== null ? String(range.max) : 'Max';

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2 px-1 pt-1">
        <button
          onClick={() => handleBoundaryClick('min')}
          className={cn(
            'font-onest flex h-[34px] flex-1 items-center justify-center rounded-[6px] border text-[13px] leading-[18px] font-medium transition-colors',
            activeBoundary === 'min'
              ? 'border-[#1F1F1F] bg-[#F7F7F7] text-[#1F1F1F]'
              : range.min !== null
                ? 'border-[#1F1F1F] bg-white text-[#1F1F1F]'
                : 'border-[#E0E1E2] bg-white text-[#686868] hover:bg-[#F7F7F7]'
          )}
        >
          {minLabel}
        </button>
        <button
          onClick={() => handleBoundaryClick('max')}
          className={cn(
            'font-onest flex h-[34px] flex-1 items-center justify-center rounded-[6px] border text-[13px] leading-[18px] font-medium transition-colors',
            activeBoundary === 'max'
              ? 'border-[#1F1F1F] bg-[#F7F7F7] text-[#1F1F1F]'
              : range.max !== null
                ? 'border-[#1F1F1F] bg-white text-[#1F1F1F]'
                : 'border-[#E0E1E2] bg-white text-[#686868] hover:bg-[#F7F7F7]'
          )}
        >
          {maxLabel}
        </button>
      </div>

      <div className="flex flex-col gap-0.5 overflow-y-auto">
        {options.map(opt => {
          const currentVal = activeBoundary === 'min' ? range.min : range.max;
          const isSelected = currentVal === opt;
          return (
            <button
              key={opt}
              onClick={() => handleValueSelect(opt)}
              className={cn(
                'font-onest flex h-[32px] w-full items-center gap-2 rounded-[6px] px-3 text-left text-[14px] leading-[18px] font-medium text-[#686868] transition-colors hover:bg-[#F7F7F7]',
                isSelected && 'bg-[#F7F7F7] text-[#1F1F1F]'
              )}
            >
              <span className="flex-1">{opt}</span>
              {isSelected && <Check className="size-3.5 shrink-0 text-[#1F1F1F]" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SelectableList({
  searchValue,
  onSearchChange,
  children,
}: {
  searchValue: string;
  onSearchChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="flex h-9 shrink-0 items-center gap-2 rounded-[6px] border border-[#E0E1E2] bg-white px-2 py-2.5">
        <Search className="size-4 shrink-0 text-[#686868]" />
        <input
          type="text"
          value={searchValue}
          onChange={e => onSearchChange(e.target.value)}
          placeholder="Search"
          className="font-onest flex-1 bg-transparent text-[14px] leading-6 font-normal text-[#686868] placeholder:text-[#686868] focus:outline-none"
          autoFocus
        />
      </div>
      <div className="flex flex-col gap-3 overflow-y-auto">{children}</div>
    </div>
  );
}

function EmptyRight({ text }: { text: string }) {
  return <p className="px-4 py-6 text-center text-[13px] text-[#0A0A0A]/40">{text}</p>;
}
