import { Search, X } from 'lucide-react';

import { SEARCH_PLACEHOLDER } from './constants';

interface FilterSearchInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function FilterSearchInput({ value, onChange }: FilterSearchInputProps) {
  return (
    <div className="border-border bg-background flex h-9 min-w-0 flex-1 items-center gap-2 rounded-[6px] border px-3 py-2.5 sm:w-126.25 sm:flex-none md:w-11/12">
      <Search className="text-muted-foreground size-4 shrink-0" />
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={SEARCH_PLACEHOLDER}
        className="font-onest text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-[14px] leading-6 font-normal focus:outline-none"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="text-muted-foreground hover:text-foreground shrink-0 transition-colors"
          aria-label="Clear search"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
