import { useState } from 'react';

import { cn } from '@lib/utils';

import { useIsMobile } from '@/shared/hooks/use-mobile';

export interface FilterColumnDef {
  id: string;
  label: string;
  icon?: React.ReactNode;
  hasFilter?: boolean;
  filterCount?: number;
}

interface FilterPanelLayoutProps {
  columns: FilterColumnDef[];
  onColumnChange?: (id: string) => void;
  children: (activeId: string) => React.ReactNode;
}

export function FilterPanelLayout({ columns, onColumnChange, children }: FilterPanelLayoutProps) {
  const isMobile = useIsMobile();
  const [activeId, setActiveId] = useState(columns[0]?.id ?? '');

  function handleColumnChange(id: string) {
    setActiveId(id);
    onColumnChange?.(id);
  }

  if (isMobile) {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3 py-3">
          {children(activeId)}
        </div>
        <div className="scrollbar-none border-border flex shrink-0 gap-1 overflow-x-auto border-b px-3 py-2">
          {columns.map(col => {
            const isActive = activeId === col.id;
            return (
              <button
                key={col.id}
                onClick={() => handleColumnChange(col.id)}
                className={cn(
                  'font-onest flex h-8 shrink-0 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium whitespace-nowrap transition-colors',
                  isActive
                    ? 'bg-foreground text-background'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                )}
              >
                {col.icon}
                <span>{col.label}</span>
                {col.hasFilter && (
                  <span
                    className={cn(
                      'flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold',
                      isActive ? 'bg-background text-foreground' : 'bg-foreground text-background'
                    )}
                  >
                    {col.filterCount && col.filterCount > 1 ? col.filterCount : '•'}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="flex max-h-[min(476px,80dvh)]">
      <div className="border-border bg-popover flex w-60 shrink-0 flex-col gap-1 overflow-y-auto overscroll-contain rounded-l-2xl border-r px-2 py-3">
        {columns.map(col => {
          const isActive = activeId === col.id;
          return (
            <button
              key={col.id}
              onClick={() => handleColumnChange(col.id)}
              className={cn(
                'font-onest text-muted-foreground hover:bg-muted flex h-8.5 items-center gap-2 rounded-[6px] px-3 text-left text-[14px] leading-4.5 font-medium transition-colors',
                isActive && 'bg-muted text-foreground'
              )}
            >
              {col.icon}
              <span className="flex-1 truncate">{col.label}</span>
              {col.hasFilter && <span className="bg-foreground size-1.5 shrink-0 rounded-full" />}
              {isActive && (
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
      <div className="bg-popover flex min-h-0 w-60 min-w-0 flex-1 flex-col overflow-hidden rounded-r-2xl px-2 py-3">
        {children(activeId)}
      </div>
    </div>
  );
}
