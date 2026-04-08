import { X } from 'lucide-react';

export interface FilterChip {
  key: string;
  label: string;
  icon?: React.ReactNode;
  onRemove: () => void;
}

interface FilterChipListProps {
  chips: FilterChip[];
  onClearAll?: () => void;
}

export function FilterChipList({ chips, onClearAll }: FilterChipListProps) {
  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map(chip => (
        <span
          key={chip.key}
          className="font-onest border-border bg-muted text-foreground flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[13px] font-medium"
        >
          {chip.icon}
          {chip.label}
          <button
            className="text-muted-foreground hover:text-foreground transition-colors"
            onClick={chip.onRemove}
            aria-label={`Remove ${chip.label} filter`}
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      {onClearAll && (
        <button
          onClick={onClearAll}
          className="font-onest text-muted-foreground hover:text-foreground ml-2 text-[14px] font-medium transition-colors"
        >
          Clear all
        </button>
      )}
    </div>
  );
}
