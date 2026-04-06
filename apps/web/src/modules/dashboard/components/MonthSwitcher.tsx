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
        className="flex size-9 shrink-0 items-center justify-center rounded-md border border-[#E0E1E2] bg-white hover:bg-[#F9FAFB]"
      >
        <ChevronLeft className="size-4 text-[#1F1F1F]" />
      </button>
      <div className="flex h-9 flex-1 items-center justify-center rounded-md border border-[#E0E1E2] bg-white px-4">
        <span className="font-exo2 text-sm leading-none font-semibold whitespace-nowrap text-[#111827]">
          {label}
        </span>
      </div>
      <button
        onClick={() => navigate('next')}
        aria-label="Next month"
        className="flex size-9 shrink-0 items-center justify-center rounded-md border border-[#E0E1E2] bg-white hover:bg-[#F9FAFB]"
      >
        <ChevronRight className="size-4 text-[#1F1F1F]" />
      </button>
    </div>
  );
}
