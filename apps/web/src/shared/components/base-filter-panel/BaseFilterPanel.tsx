import { useEffect, useRef, useState } from 'react';

import { Filter } from 'lucide-react';

import { Popover, PopoverContent, PopoverTrigger } from '@ui/popover';
import { Sheet, SheetContent, SheetTrigger } from '@ui/sheet';

import { cn } from '@lib/utils';

import { useIsMobile } from '@/shared/hooks/use-mobile';

export interface BaseFilterPanelProps {
  activeCount: number;
  content: React.ReactNode;
  chips?: React.ReactNode;
  onReset: () => void;
}

export function BaseFilterPanel({ activeCount, content, chips }: BaseFilterPanelProps) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const popoverContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = popoverContentRef.current;
    if (!el) return;

    const handler = (e: WheelEvent) => {
      e.stopPropagation();
    };

    el.addEventListener('wheel', handler, { passive: true });
    return () => el.removeEventListener('wheel', handler);
  }, [open]);

  const triggerButton = (
    <button
      className={cn(
        'border-border bg-background hover:bg-muted flex h-10 w-10 shrink-0 items-center justify-center rounded-md border transition-colors',
        activeCount > 0 && 'bg-muted'
      )}
      aria-label="Open filters"
    >
      <Filter
        className={cn(
          'size-4 shrink-0 transition-colors',
          activeCount > 0 ? 'text-muted-foreground' : 'text-foreground'
        )}
      />
    </button>
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        {isMobile ? (
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>{triggerButton}</SheetTrigger>
            <SheetContent
              side="bottom"
              showCloseButton={false}
              className="flex max-h-[85dvh] flex-col gap-0 rounded-t-2xl p-0"
            >
              <div className="flex min-h-0 flex-1 flex-col">{content}</div>

              <div className="border-border border-t px-4 py-3">
                <button
                  onClick={() => setOpen(false)}
                  className="font-onest w-full rounded-lg bg-[#1F1F1F] py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#333]"
                >
                  Apply
                </button>
              </div>
            </SheetContent>
          </Sheet>
        ) : (
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>{triggerButton}</PopoverTrigger>
            <PopoverContent
              align="start"
              sideOffset={6}
              className="border-border w-[min(480px,calc(100vw-32px))] overflow-hidden rounded-2xl border p-0 shadow-lg"
            >
              <div
                ref={popoverContentRef}
                className="flex max-h-[min(476px,80dvh)] overscroll-contain"
              >
                {content}
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>

      {chips}
    </div>
  );
}
