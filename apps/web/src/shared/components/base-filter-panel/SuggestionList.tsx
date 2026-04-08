import { Check } from 'lucide-react';

import { cn } from '@lib/utils';

import { EmptyRight, SelectableList } from './SelectableList';

interface SuggestionListProps {
  options: string[];
  selected: string | undefined;
  search: string;
  onSearchChange: (v: string) => void;
  onSelect: (val: string | undefined) => void;
}

export function SuggestionList({
  options,
  selected,
  search,
  onSearchChange,
  onSelect,
}: SuggestionListProps) {
  const filtered = search
    ? options.filter(o => o.toLowerCase().includes(search.toLowerCase()))
    : options;

  return (
    <SelectableList searchValue={search} onSearchChange={onSearchChange} autoFocus>
      {filtered.map(opt => {
        const isSelected = selected === opt;
        return (
          <button
            key={opt}
            onClick={() => onSelect(isSelected ? undefined : opt)}
            className={cn(
              'font-onest text-muted-foreground hover:bg-muted flex h-8.5 w-full items-center gap-2 rounded-[6px] px-3 py-2 text-left text-[14px] leading-4.5 font-medium transition-colors',
              isSelected && 'bg-muted'
            )}
          >
            <span className="flex-1 truncate">{opt}</span>
            {isSelected && <Check className="text-foreground size-3.5 shrink-0" />}
          </button>
        );
      })}
      {filtered.length === 0 && <EmptyRight text="No results" />}
    </SelectableList>
  );
}
