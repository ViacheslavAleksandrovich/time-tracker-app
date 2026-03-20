import { cn } from '@lib/utils';

interface EmployedTimeBarProps {
  percent: number;
}

export function EmployedTimeBar({ percent }: EmployedTimeBarProps) {
  const clamped = Math.min(percent, 100);
  const isOver = percent > 100;

  return (
    <div className="flex items-center gap-2">
      <div className="relative h-1.5 flex-1 overflow-visible rounded-full bg-[#E5E5E5]">
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            width: `${clamped}%`,
            backgroundColor: isOver ? '#D95B5B' : '#4E916B',
          }}
        />
        {isOver && (
          <div
            className="absolute top-1/2 size-2.5 -translate-y-1/2 rounded-full border-2 border-white bg-[#D95B5B]"
            style={{ left: '100%', transform: 'translate(-50%, -50%)' }}
          />
        )}
      </div>
      <span
        className={cn(
          'shrink-0 text-right font-medium',
          isOver ? 'text-[#D95B5B]' : 'text-[#171717]'
        )}
      >
        {percent}%
      </span>
    </div>
  );
}
