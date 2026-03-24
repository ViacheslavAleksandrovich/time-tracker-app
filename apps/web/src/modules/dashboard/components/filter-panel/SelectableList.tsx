import { Search } from 'lucide-react';

interface SelectableListProps {
  searchValue: string;
  onSearchChange: (v: string) => void;
  children: React.ReactNode;
}

export function SelectableList({ searchValue, onSearchChange, children }: SelectableListProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="flex h-9 shrink-0 items-center gap-2 rounded-[6px] border border-[#E0E1E2] bg-white px-2 py-2.5">
        <Search className="size-4 shrink-0 text-[#686868]" />
        <input
          type="text"
          value={searchValue}
          onChange={e => onSearchChange(e.target.value)}
          placeholder="Search"
          className="font-onest flex-1 bg-transparent text-[14px] leading-6 font-normal text-[#686868] placeholder:text-[#686868] focus:outline-none"
          autoFocus
        />
      </div>
      <div className="flex flex-col gap-3 overflow-y-auto">{children}</div>
    </div>
  );
}

export function EmptyRight({ text }: { text: string }) {
  return <p className="px-4 py-6 text-center text-[13px] text-[#0A0A0A]/40">{text}</p>;
}
