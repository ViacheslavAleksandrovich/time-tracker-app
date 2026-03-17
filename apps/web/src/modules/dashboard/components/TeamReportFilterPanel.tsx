import { useMemo, useState } from 'react';

import { Check, Filter, FolderOpen, Search, UserRound, X } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@ui/avatar';
import { Popover, PopoverContent, PopoverTrigger } from '@ui/popover';

import { cn } from '@lib/utils';

import type { EmployeeRow } from '@/modules/dashboard/types/team-report.types';
import {
  DEFAULT_TEAM_REPORT_FILTERS,
  type TeamReportFilters,
} from '@/modules/dashboard/types/team-report.types';
import { getInitials } from '@/shared/utils/format';

export type FilterableColumn =
  | 'employee'
  | 'projects'
  | 'week1'
  | 'week2'
  | 'week3'
  | 'week4'
  | 'week5'
  | 'total'
  | 'employedTime'
  | 'ptoHours'
  | 'pm'
  | 'format';

const COLUMN_LABELS: Record<FilterableColumn, string> = {
  employee: 'Employee',
  projects: 'Projects',
  week1: 'Week 1',
  week2: 'Week 2',
  week3: 'Week 3',
  week4: 'Week 4',
  week5: 'Week 5',
  total: 'Total',
  employedTime: 'Employed Time %',
  ptoHours: 'PTO Hours',
  pm: 'PM',
  format: 'Format',
};

const ALL_COLUMNS: FilterableColumn[] = [
  'employee',
  'projects',
  'week1',
  'week2',
  'week3',
  'week4',
  'week5',
  'total',
  'employedTime',
  'ptoHours',
  'pm',
  'format',
];

const WEEK_COLS: FilterableColumn[] = ['week1', 'week2', 'week3', 'week4', 'week5'];

const FILTERABLE_COLS = new Set<FilterableColumn>(['employee', 'projects', 'pm', 'format']);

const WORK_FORMAT_OPTIONS = [
  { value: 'FULL_TIME', label: 'Full-time' },
  { value: 'PART_TIME', label: 'Part-time' },
];

function getWeekDot(col: FilterableColumn): string | null {
  if (WEEK_COLS.includes(col)) return col === 'week1' ? '#F97316' : '#4E916B';
  return null;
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
  filters: TeamReportFilters;
  onFiltersChange: (filters: TeamReportFilters) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
}

export function TeamReportFilterPanel({
  employees,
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

  function toggle(key: FilterKey, id: string) {
    const current = filters[key];
    const next = current.includes(id) ? current.filter(v => v !== id) : [...current, id];
    onFiltersChange({ ...filters, [key]: next });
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

  const filteredEmployees = employees.filter(emp => emp.name?.toLowerCase().includes(searchLower));
  const filteredProjects = allProjects.filter(p => p.name.toLowerCase().includes(searchLower));
  const filteredPms = allPms.filter(pm => pm.name?.toLowerCase().includes(searchLower));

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
                {ALL_COLUMNS.map(col => {
                  const dot = getWeekDot(col);
                  const isActive = activeColumn === col;
                  const hasFilter = FILTERABLE_COLS.has(col);

                  return (
                    <button
                      key={col}
                      onClick={() => handleColumnClick(col)}
                      className={cn(
                        'flex items-center gap-2 px-3 py-2.5 text-left text-[13px] text-[#171717] transition-colors hover:bg-[#F5F5F5] md:px-4 md:py-2 md:text-[14px]',
                        isActive && 'bg-[#F5F5F5] font-medium'
                      )}
                    >
                      {dot ? (
                        <span
                          className="size-2 shrink-0 rounded-full"
                          style={{ backgroundColor: dot }}
                        />
                      ) : (
                        <span className="size-2 shrink-0" />
                      )}
                      <span className="flex-1">{COLUMN_LABELS[col]}</span>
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
                          filters.selectedEmployeeIds.includes(emp.userId) && 'bg-[#F5F5F5]'
                        )}
                      >
                        <Avatar size="sm">
                          <AvatarImage src={emp.avatarUrl ?? undefined} alt={emp.name ?? ''} />
                          <AvatarFallback className="text-[10px]">
                            {getInitials(emp.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="flex-1 text-[14px] text-[#171717]">{emp.name ?? '—'}</span>
                        {filters.selectedEmployeeIds.includes(emp.userId) && (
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
                          filters.selectedProjectIds.includes(proj.id) && 'bg-[#F5F5F5]'
                        )}
                      >
                        <span className="flex-1 text-[14px] text-[#171717]">{proj.name}</span>
                        {filters.selectedProjectIds.includes(proj.id) && (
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
                          filters.selectedPmIds.includes(pm.id) && 'bg-[#F5F5F5]'
                        )}
                      >
                        <Avatar size="sm">
                          <AvatarImage src={pm.avatarUrl ?? undefined} alt={pm.name ?? ''} />
                          <AvatarFallback className="text-[10px]">
                            {getInitials(pm.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="flex-1 text-[14px] text-[#171717]">{pm.name ?? '—'}</span>
                        {filters.selectedPmIds.includes(pm.id) && (
                          <Check className="size-3.5 text-[#171717]" />
                        )}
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
                          filters.selectedFormats.includes(opt.value) && 'bg-[#F5F5F5]'
                        )}
                      >
                        <span className="flex-1 text-[14px] text-[#171717]">{opt.label}</span>
                        {filters.selectedFormats.includes(opt.value) && (
                          <Check className="size-3.5 text-[#171717]" />
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {!FILTERABLE_COLS.has(activeColumn) && (
                  <div className="flex flex-1 items-center justify-center">
                    <p className="text-[13px] text-[#0A0A0A]/40">
                      No filters available for {COLUMN_LABELS[activeColumn]}
                    </p>
                  </div>
                )}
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
