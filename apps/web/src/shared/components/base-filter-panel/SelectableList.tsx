import { Search } from 'lucide-react';

interface SelectableListProps {
  searchValue: string;
  onSearchChange: (v: string) => void;
  autoFocus?: boolean;
  children: React.ReactNode;
}

export function SelectableList({
  searchValue,
  onSearchChange,
  autoFocus,
  children,
}: SelectableListProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="border-border bg-background flex h-9 shrink-0 items-center gap-2 rounded-[6px] border px-2 py-2.5">
        <Search className="text-muted-foreground size-4 shrink-0" />
        <input
          type="text"
          value={searchValue}
          onChange={e => onSearchChange(e.target.value)}
          placeholder="Search"
          className="font-onest text-foreground placeholder:text-muted-foreground flex-1 bg-transparent text-[14px] leading-6 font-normal focus:outline-none"
          autoFocus={autoFocus}
        />
      </div>
      <div className="flex flex-col gap-3 overflow-y-auto">{children}</div>
    </div>
  );
}

export function EmptyRight({ text }: { text: string }) {
  return <p className="text-muted-foreground/40 px-4 py-6 text-center text-[13px]">{text}</p>;
}
