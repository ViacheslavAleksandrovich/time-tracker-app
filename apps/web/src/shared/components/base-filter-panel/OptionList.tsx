import { Check } from 'lucide-react';

import { cn } from '@lib/utils';

import { EmptyRight } from './SelectableList';
import { SelectableList } from './SelectableList';

interface OptionListProps {
  options: { value: string; label: string }[];
  selected: string | undefined;
  search: string;
  onSearchChange: (v: string) => void;
  onSelect: (val: string | undefined) => void;
}

export function OptionList({
  options,
  selected,
  search,
  onSearchChange,
  onSelect,
}: OptionListProps) {
  const filtered = search
    ? options.filter(o => o.label.toLowerCase().includes(search.toLowerCase()))
    : options;

  return (
    <SelectableList searchValue={search} onSearchChange={onSearchChange}>
      {filtered.map(opt => {
        const isSelected = selected === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onSelect(isSelected ? undefined : opt.value)}
            className={cn(
              'font-onest text-muted-foreground hover:bg-muted flex h-8.5 w-full items-center gap-2 rounded-[6px] px-3 py-2 text-left text-[14px] leading-4.5 font-medium transition-colors',
              isSelected && 'bg-muted'
            )}
          >
            <span className="flex-1 truncate">{opt.label}</span>
            {isSelected && <Check className="text-foreground size-3.5 shrink-0" />}
          </button>
        );
      })}
      {filtered.length === 0 && <EmptyRight text="No results" />}
    </SelectableList>
  );
}
