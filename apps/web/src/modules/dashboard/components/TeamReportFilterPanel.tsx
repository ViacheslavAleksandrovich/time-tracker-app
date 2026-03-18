import { useMemo, useState } from 'react';

import { Check, Filter, FolderOpen, Search, UserRound, X } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@ui/avatar';
import { Popover, PopoverContent, PopoverTrigger } from '@ui/popover';

import { cn } from '@lib/utils';

import type { EmployeeRow, WeekInfo } from '@/modules/dashboard/types/team-report.types';
import {
  DEFAULT_TEAM_REPORT_FILTERS,
  type TeamReportFilters,
} from '@/modules/dashboard/types/team-report.types';
import { getInitials } from '@/shared/utils/format';

const WEEK_DOT_COLOR = '#F97316';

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
  {
    key: 'selectedEmployeeIds',
    label: 'Employee',
    icon: <UserRound className="size-3.5 shrink-0" />,
  },
  {
    key: 'selectedProjectIds',
    label: 'Projects',
    icon: <FolderOpen className="size-3.5 shrink-0" />,
  },
  {
    key: 'selectedPmIds',
    label: 'PM',
    icon: <UserRound className="size-3.5 shrink-0" />,
  },
  {
    key: 'selectedFormats',
    label: 'Format',
    icon: <Filter className="size-3.5 shrink-0" />,
  },
];

interface TeamReportFilterPanelProps {
  employees: EmployeeRow[];
  weeks: WeekInfo[];
  filters: TeamReportFilters;
  onFiltersChange: (filters: TeamReportFilters) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
}

export function TeamReportFilterPanel({
  employees,
  weeks,
  filters,
  onFiltersChange,
  searchValue,
  onSearchChange,
}: TeamReportFilterPanelProps) {
  const [open, setOpen] = useState(false);
  const [activeColumn, setActiveColumn] = useState<FilterableColumn>('employee');
  const [rightSearch, setRightSearch] = useState('');

  const activeFilterCount =
    filters.selectedEmployeeIds.length +
    filters.selectedProjectIds.length +
    filters.selectedPmIds.length +
    filters.selectedFormats.length;

  const activeChips = CHIP_CONFIGS.filter(c => filters[c.key].length > 0);

  const allProjects = useMemo(() => {
    const map = new Map<string, string>();
    for (const emp of employees) {
      for (const proj of emp.projects) {
        if (!map.has(proj.projectId)) map.set(proj.projectId, proj.projectName);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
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
                'flex h-10 shrink-0 items-center gap-2 rounded-md border border-[#E0E1E2] bg-white px-4 transition-colors hover:bg-[#F5F5F5]',
                open && 'bg-[#F5F5F5]'
              )}
            >
              <Filter className="size-4 text-[#1F1F1F]" />
              {activeFilterCount > 0 && (
                <span className="flex size-4 items-center justify-center rounded-full bg-[#171717] text-[10px] font-medium text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </PopoverTrigger>

          <PopoverContent
            align="start"
            sideOffset={6}
            className="w-[min(480px,calc(100vw-32px))] p-0 shadow-lg"
          >
            <div className="flex max-h-[min(440px,80dvh)]">
              <div className="flex w-36 shrink-0 flex-col overflow-y-auto border-r border-[#E5E5E5] md:w-40">
                {allColumns.map(col => {
                  const isWeek = isWeekColumn(col);
                  const isActive = activeColumn === col;
                  const hasFilter = !isWeek && FILTERABLE_COLS.has(col as StaticColumn);

                  return (
                    <button
                      key={col}
                      onClick={() => handleColumnClick(col)}
                      className={cn(
                        'flex items-center gap-2 px-3 py-2.5 text-left text-[13px] text-[#171717] transition-colors hover:bg-[#F5F5F5] md:px-4 md:py-2 md:text-[14px]',
                        isActive && 'bg-[#F5F5F5] font-medium'
                      )}
                    >
                      {isWeek ? (
                        <span
                          className="size-2 shrink-0 rounded-full"
                          style={{ backgroundColor: WEEK_DOT_COLOR }}
                        />
                      ) : (
                        <span className="size-2 shrink-0" />
                      )}
                      <span className="flex-1">{getColumnLabel(col, weeks)}</span>
                      {hasFilter && (
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 14 14"
                          fill="none"
                          className="shrink-0 text-[#0A0A0A]/40"
                        >
                          <path
                            d="M5 3l4 4-4 4"
                            stroke="currentColor"
                            strokeWidth="1.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-1 flex-col overflow-hidden">
                {activeColumn === 'employee' && (
                  <SelectableList searchValue={rightSearch} onSearchChange={setRightSearch}>
                    {filteredEmployees.map(emp => (
                      <button
                        key={emp.userId}
                        onClick={() => toggle('selectedEmployeeIds', emp.userId)}
                        className={cn(
                          'flex w-full items-center gap-2 px-3 py-2.5 text-left transition-colors hover:bg-[#F5F5F5] md:px-4 md:py-2',
                          selectedEmployeeSet.has(emp.userId) && 'bg-[#F5F5F5]'
                        )}
                      >
                        <Avatar size="sm">
                          <AvatarImage src={emp.avatarUrl ?? undefined} alt={emp.name ?? ''} />
                          <AvatarFallback className="text-[10px]">
                            {getInitials(emp.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="flex-1 text-[14px] text-[#171717]">{emp.name ?? '—'}</span>
                        {selectedEmployeeSet.has(emp.userId) && (
                          <Check className="size-3.5 text-[#171717]" />
                        )}
                      </button>
                    ))}
                    {filteredEmployees.length === 0 && <EmptyRight text="No employees found" />}
                  </SelectableList>
                )}

                {activeColumn === 'projects' && (
                  <SelectableList searchValue={rightSearch} onSearchChange={setRightSearch}>
                    {filteredProjects.map(proj => (
                      <button
                        key={proj.id}
                        onClick={() => toggle('selectedProjectIds', proj.id)}
                        className={cn(
                          'flex w-full items-center gap-2 px-3 py-2.5 text-left transition-colors hover:bg-[#F5F5F5] md:px-4 md:py-2',
                          selectedProjectSet.has(proj.id) && 'bg-[#F5F5F5]'
                        )}
                      >
                        <span className="flex-1 text-[14px] text-[#171717]">{proj.name}</span>
                        {selectedProjectSet.has(proj.id) && (
                          <Check className="size-3.5 text-[#171717]" />
                        )}
                      </button>
                    ))}
                    {filteredProjects.length === 0 && <EmptyRight text="No projects found" />}
                  </SelectableList>
                )}

                {activeColumn === 'pm' && (
                  <SelectableList searchValue={rightSearch} onSearchChange={setRightSearch}>
                    {filteredPms.map(pm => (
                      <button
                        key={pm.id}
                        onClick={() => toggle('selectedPmIds', pm.id)}
                        className={cn(
                          'flex w-full items-center gap-2 px-3 py-2.5 text-left transition-colors hover:bg-[#F5F5F5] md:px-4 md:py-2',
                          selectedPmSet.has(pm.id) && 'bg-[#F5F5F5]'
                        )}
                      >
                        <Avatar size="sm">
                          <AvatarImage src={pm.avatarUrl ?? undefined} alt={pm.name ?? ''} />
                          <AvatarFallback className="text-[10px]">
                            {getInitials(pm.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="flex-1 text-[14px] text-[#171717]">{pm.name ?? '—'}</span>
                        {selectedPmSet.has(pm.id) && <Check className="size-3.5 text-[#171717]" />}
                      </button>
                    ))}
                    {filteredPms.length === 0 && <EmptyRight text="No PMs found" />}
                  </SelectableList>
                )}

                {activeColumn === 'format' && (
                  <div className="flex-1 overflow-y-auto">
                    {WORK_FORMAT_OPTIONS.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => toggle('selectedFormats', opt.value)}
                        className={cn(
                          'flex w-full items-center gap-2 px-3 py-2.5 text-left transition-colors hover:bg-[#F5F5F5] md:px-4 md:py-2',
                          selectedFormatSet.has(opt.value) && 'bg-[#F5F5F5]'
                        )}
                      >
                        <span className="flex-1 text-[14px] text-[#171717]">{opt.label}</span>
                        {selectedFormatSet.has(opt.value) && (
                          <Check className="size-3.5 text-[#171717]" />
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {isWeekColumn(activeColumn) ||
                (!isWeekColumn(activeColumn) &&
                  !FILTERABLE_COLS.has(activeColumn as StaticColumn)) ? (
                  <div className="flex flex-1 items-center justify-center">
                    <p className="text-[13px] text-[#0A0A0A]/40">
                      No filters available for {getColumnLabel(activeColumn, weeks)}
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <div className="flex h-10 min-w-52 items-center gap-1.5 rounded-md border border-[#E0E1E2] bg-white px-4 sm:w-126.25">
          <input
            type="text"
            value={searchValue}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="Search by employee, project or PM…"
            className="font-onest min-w-0 flex-1 bg-transparent text-[16px] leading-6 font-normal text-[#1F1F1F] placeholder:text-[#6F6F6F] focus:outline-none"
          />
          <Search className="size-5 shrink-0 text-[#1F1F1F]" />
        </div>
      </div>

      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {activeChips.map(chip => (
            <span
              key={chip.key}
              className="flex items-center gap-1 rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1 text-[12px] text-[#171717] shadow-sm md:gap-1.5 md:px-3 md:py-1.5 md:text-[13px]"
            >
              {chip.icon}
              <span>
                {chip.label} <span className="font-medium">+{filters[chip.key].length}</span>
              </span>
              <button
                onClick={() => clearChip(chip.key)}
                className="ml-0.5 rounded-sm text-[#0A0A0A]/40 transition-colors hover:text-[#171717]"
                aria-label={`Clear ${chip.label} filter`}
              >
                <X className="size-3" />
              </button>
            </span>
          ))}
          <button
            onClick={clearAllFilters}
            className="text-[12px] text-[#0A0A0A]/50 transition-colors hover:text-[#171717] md:text-[13px]"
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
    <>
      <div className="flex items-center gap-2 border-b border-[#E5E5E5] px-3 py-2.5 md:py-2">
        <Search className="size-4 shrink-0 text-[#0A0A0A]/40" />
        <input
          type="text"
          value={searchValue}
          onChange={e => onSearchChange(e.target.value)}
          placeholder="Search"
          className="flex-1 bg-transparent text-[13px] text-[#171717] placeholder:text-[#0A0A0A]/40 focus:outline-none md:text-[14px]"
          autoFocus
        />
      </div>
      <div className="flex-1 overflow-y-auto">{children}</div>
    </>
  );
}

function EmptyRight({ text }: { text: string }) {
  return <p className="px-4 py-6 text-center text-[13px] text-[#0A0A0A]/40">{text}</p>;
}
