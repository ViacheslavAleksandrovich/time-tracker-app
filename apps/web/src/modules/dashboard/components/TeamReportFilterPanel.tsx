import { useEffect, useMemo, useState } from 'react';

import { ArrowUpDown, Check, Filter, Search, X } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@ui/avatar';
import { Popover, PopoverContent, PopoverTrigger } from '@ui/popover';

import { cn } from '@lib/utils';

import { COLUMN_ICON } from '@/modules/dashboard/components/team-report-table/header-icons';
import type { EmployeeRow, WeekInfo } from '@/modules/dashboard/types/team-report.types';
import {
  DEFAULT_TEAM_REPORT_FILTERS,
  type TeamReportFilters,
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

const FILTERABLE_COLS = new Set<StaticColumn>(['employee', 'projects', 'pm', 'format']);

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

type FilterKey = keyof Pick<
  TeamReportFilters,
  'selectedEmployeeIds' | 'selectedProjectIds' | 'selectedPmIds' | 'selectedFormats'
>;

interface ChipConfig {
  key: FilterKey;
  label: string;
  icon: React.ReactNode;
}

const CHIP_CONFIGS: ChipConfig[] = [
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

  const activeFilterCount =
    filters.selectedEmployeeIds.length +
    filters.selectedProjectIds.length +
    filters.selectedPmIds.length +
    filters.selectedFormats.length;

  const activeChips = CHIP_CONFIGS.filter(c => filters[c.key].length > 0);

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

  function toggle(key: FilterKey, id: string) {
    const current = filters[key];
    const set = new Set(current);
    if (set.has(id)) {
      set.delete(id);
    } else {
      set.add(id);
    }
    onFiltersChange({ ...filters, [key]: Array.from(set) });
  }

  function clearChip(key: FilterKey) {
    onFiltersChange({ ...filters, [key]: [] });
  }

  function clearAllFilters() {
    onFiltersChange(DEFAULT_TEAM_REPORT_FILTERS);
  }

  function handleColumnClick(col: FilterableColumn) {
    setActiveColumn(col);
    setRightSearch('');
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
                  const hasFilter = !isWeek && FILTERABLE_COLS.has(col as StaticColumn);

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
                          <span className="size-1.5 rounded-full bg-[#F97316]" />
                        </span>
                      ) : (
                        STATIC_COLUMN_ICONS[col as StaticColumn]
                      )}
                      <span className="flex-1 truncate">{getColumnLabel(col, weeks)}</span>
                      {hasFilter && isActive && (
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
                        onClick={() => toggle('selectedEmployeeIds', emp.userId)}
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
                        onClick={() => toggle('selectedProjectIds', proj.id)}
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
                        onClick={() => toggle('selectedPmIds', pm.id)}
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
                        onClick={() => toggle('selectedFormats', opt.value)}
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

                {(isWeekColumn(activeColumn) ||
                  !FILTERABLE_COLS.has(activeColumn as StaticColumn)) && (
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
        </div>
      </div>

      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {activeChips.map(chip => (
            <span
              key={chip.key}
              className="font-onest flex items-center gap-2 rounded-lg border border-[#E0E1E2] bg-[#F7F7F7] px-3 py-[7px] text-[14px] font-medium text-[#1F1F1F]"
            >
              {chip.icon}
              <span>
                {chip.label} <span>+{filters[chip.key].length}</span>
              </span>
              <button
                onClick={() => clearChip(chip.key)}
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
