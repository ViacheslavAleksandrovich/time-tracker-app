import { Search, X } from 'lucide-react';

import { SEARCH_PLACEHOLDER } from './constants';

interface FilterSearchInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function FilterSearchInput({ value, onChange }: FilterSearchInputProps) {
  return (
    <div className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-[6px] border border-[#E0E1E2] bg-white px-3 py-2.5 sm:w-126.25 sm:flex-none">
      <Search className="size-4 shrink-0 text-[#686868]" />
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={SEARCH_PLACEHOLDER}
        className="font-onest min-w-0 flex-1 bg-transparent text-[14px] leading-6 font-normal text-[#686868] placeholder:text-[#686868] focus:outline-none"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="shrink-0 text-[#686868] transition-colors hover:text-[#1F1F1F]"
          aria-label="Clear search"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
