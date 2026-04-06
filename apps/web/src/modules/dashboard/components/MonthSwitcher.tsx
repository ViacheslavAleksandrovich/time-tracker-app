import { format } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface MonthSwitcherProps {
  year: number;
  month: number;
  onChange: (year: number, month: number) => void;
}

export function MonthSwitcher({ year, month, onChange }: MonthSwitcherProps) {
  const date = new Date(year, month - 1, 1);
  const label = format(date, 'MMMM yyyy');

  function navigate(direction: 'prev' | 'next') {
    const d = new Date(year, month - 1 + (direction === 'next' ? 1 : -1), 1);
    onChange(d.getFullYear(), d.getMonth() + 1);
  }

  return (
    <div className="flex w-full items-center gap-3">
      <button
        onClick={() => navigate('prev')}
        aria-label="Previous month"
        className="border-border bg-background hover:bg-muted flex size-9 shrink-0 items-center justify-center rounded-md border"
      >
        <ChevronLeft className="text-foreground size-4" />
      </button>
      <div className="border-border bg-background flex h-9 flex-1 items-center justify-center rounded-md border px-4">
        <span className="font-exo2 text-foreground text-sm leading-none font-semibold whitespace-nowrap">
          {label}
        </span>
      </div>
      <button
        onClick={() => navigate('next')}
        aria-label="Next month"
        className="border-border bg-background hover:bg-muted flex size-9 shrink-0 items-center justify-center rounded-md border"
      >
        <ChevronRight className="text-foreground size-4" />
      </button>
    </div>
  );
}
