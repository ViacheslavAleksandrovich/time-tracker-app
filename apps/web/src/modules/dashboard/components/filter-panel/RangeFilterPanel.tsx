import { useState } from 'react';

import { Check } from 'lucide-react';

import { cn } from '@lib/utils';

import type { RangeFilter } from '@/modules/dashboard/types/team-report.types';

interface RangeFilterPanelProps {
  range: RangeFilter;
  options: number[];
  onChange: (boundary: 'min' | 'max', value: number | null) => void;
}

export function RangeFilterPanel({ range, options, onChange }: RangeFilterPanelProps) {
  const [activeBoundary, setActiveBoundary] = useState<'min' | 'max'>('min');

  function handleValueSelect(value: number) {
    const current = activeBoundary === 'min' ? range.min : range.max;

    if (current === value) {
      onChange(activeBoundary, null);
      return;
    }

    if (activeBoundary === 'min' && range.max !== null && value > range.max) {
      onChange('max', null);
    }
    if (activeBoundary === 'max' && range.min !== null && value < range.min) {
      onChange('min', null);
    }

    onChange(activeBoundary, value);
  }

  const minLabel = range.min !== null ? String(range.min) : 'Min';
  const maxLabel = range.max !== null ? String(range.max) : 'Max';

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2 px-1 pt-1">
        <button
          onClick={() => setActiveBoundary('min')}
          className={cn(
            'font-onest flex h-8.5 flex-1 items-center justify-center rounded-[6px] border text-[13px] leading-4.5 font-medium transition-colors',
            activeBoundary === 'min'
              ? 'border-foreground bg-muted text-foreground'
              : range.min !== null
                ? 'border-foreground bg-background text-foreground'
                : 'border-border bg-background text-muted-foreground hover:bg-muted'
          )}
        >
          {minLabel}
        </button>
        <button
          onClick={() => setActiveBoundary('max')}
          className={cn(
            'font-onest flex h-8.5 flex-1 items-center justify-center rounded-[6px] border text-[13px] leading-4.5 font-medium transition-colors',
            activeBoundary === 'max'
              ? 'border-foreground bg-muted text-foreground'
              : range.max !== null
                ? 'border-foreground bg-background text-foreground'
                : 'border-border bg-background text-muted-foreground hover:bg-muted'
          )}
        >
          {maxLabel}
        </button>
      </div>

      <div className="flex flex-col gap-0.5 overflow-y-auto">
        {options.map(opt => {
          const currentVal = activeBoundary === 'min' ? range.min : range.max;
          const isSelected = currentVal === opt;
          const isDisabled =
            (activeBoundary === 'min' && range.max !== null && opt > range.max) ||
            (activeBoundary === 'max' && range.min !== null && opt < range.min);
          return (
            <button
              key={opt}
              onClick={() => handleValueSelect(opt)}
              disabled={isDisabled}
              className={cn(
                'font-onest text-muted-foreground hover:bg-muted flex h-8 w-full items-center gap-2 rounded-[6px] px-3 text-left text-[14px] leading-4.5 font-medium transition-colors',
                isSelected && 'bg-muted text-foreground',
                isDisabled && 'cursor-not-allowed opacity-35 hover:bg-transparent'
              )}
            >
              <span className="flex-1">{opt}</span>
              {isSelected && <Check className="text-foreground size-3.5 shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
