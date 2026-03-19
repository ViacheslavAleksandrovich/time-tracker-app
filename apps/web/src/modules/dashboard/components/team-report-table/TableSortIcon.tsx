import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

interface SortIconProps {
  sorted: false | 'asc' | 'desc';
  sortIndex: number;
}

export function SortIcon({ sorted, sortIndex }: SortIconProps) {
  if (sorted === 'asc')
    return (
      <span className="flex items-center gap-0.5">
        <ArrowUp className="size-3 shrink-0 text-[#171717]" />
        {sortIndex > 0 && (
          <span className="text-[10px] leading-none font-bold text-[#171717]">{sortIndex + 1}</span>
        )}
      </span>
    );
  if (sorted === 'desc')
    return (
      <span className="flex items-center gap-0.5">
        <ArrowDown className="size-3 shrink-0 text-[#171717]" />
        {sortIndex > 0 && (
          <span className="text-[10px] leading-none font-bold text-[#171717]">{sortIndex + 1}</span>
        )}
      </span>
    );
  return <ArrowUpDown className="size-3 shrink-0 text-[#0A0A0A]/30" />;
}
