import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { cn } from '@lib/utils';

import { computeEmployedTime } from '@/modules/dashboard/utils/employed-time';

const BILLABLE_COLOR = '#4B8A67';
const NON_BILLABLE_COLOR = '#1F1F1F';
const UNTRACKED_COLOR = '#D2D2D2';
const OVERTIME_COLOR = '#D95B5B';

const BILLABLE_LABEL = 'Billable';
const NON_BILLABLE_LABEL = 'Non-billable';
const UNTRACKED_LABEL = 'Untracked';
const OVERTIME_LABEL = 'Overtime';
const TOTAL_LABEL = 'Total';

interface EmployedTimeProgressBarProps {
  totalHours: number;
  billableHours: number;
  nonBillableHours: number;
  ptoHours: number;
  totalMonthWorkingHours: number;
}

interface SegmentInfo {
  color: string;
  widthPercent: number;
}

function buildSegments(
  percent: number,
  billableHours: number,
  nonBillableHours: number,
  totalMonthWorkingHours: number,
  ptoHours: number
): SegmentInfo[] {
  if (totalMonthWorkingHours <= 0) return [{ color: UNTRACKED_COLOR, widthPercent: 100 }];

  if (percent <= 0) {
    return [{ color: UNTRACKED_COLOR, widthPercent: 100 }];
  }

  const totalTrackedHours = billableHours + nonBillableHours;

  if (percent <= 100) {
    const billablePercent = (billableHours / totalMonthWorkingHours) * 100;
    const nonBillablePercent = (nonBillableHours / totalMonthWorkingHours) * 100;
    const ptoPercent = (ptoHours / totalMonthWorkingHours) * 100;
    const untrackedPercent = Math.max(0, 100 - billablePercent - nonBillablePercent - ptoPercent);

    const segments: SegmentInfo[] = [];
    if (billablePercent > 0)
      segments.push({ color: BILLABLE_COLOR, widthPercent: billablePercent });
    if (nonBillablePercent > 0)
      segments.push({ color: NON_BILLABLE_COLOR, widthPercent: nonBillablePercent });
    if (untrackedPercent > 0)
      segments.push({ color: UNTRACKED_COLOR, widthPercent: untrackedPercent });
    return segments;
  }

  const overtimeHoursFraction = (percent - 100) / percent;
  const redWidth = overtimeHoursFraction * 100;
  const normalWidth = 100 - redWidth;

  const billableOfTracked = totalTrackedHours > 0 ? billableHours / totalTrackedHours : 0;
  const nonBillableOfTracked = totalTrackedHours > 0 ? nonBillableHours / totalTrackedHours : 0;

  const greenWidth = billableOfTracked * normalWidth;
  const darkWidth = nonBillableOfTracked * normalWidth;

  const segments: SegmentInfo[] = [];
  if (greenWidth > 0) segments.push({ color: BILLABLE_COLOR, widthPercent: greenWidth });
  if (darkWidth > 0) segments.push({ color: NON_BILLABLE_COLOR, widthPercent: darkWidth });
  if (redWidth > 0) segments.push({ color: OVERTIME_COLOR, widthPercent: redWidth });
  return segments;
}

function formatHoursFixed(hours: number): string {
  if (hours === 0) return '0h';
  return `${hours.toFixed(2)}h`;
}

interface TooltipRowProps {
  dotColor?: string;
  label: string;
  percent: number;
  hours: number;
  isBold?: boolean;
  dotBorder?: boolean;
}

function TooltipRow({ dotColor, label, percent, hours, isBold, dotBorder }: TooltipRowProps) {
  const isGray = dotColor === UNTRACKED_COLOR;
  const showDot = Boolean(dotColor) && !isBold;
  return (
    <div className="flex w-full items-center gap-0">
      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        {showDot ? (
          <span
            className="shrink-0 rounded-full"
            style={{
              width: 6,
              height: 6,
              backgroundColor: dotColor,
              border: dotBorder ? '1px solid #D2D2D2' : undefined,
            }}
          />
        ) : (
          <span style={{ width: 6, height: 6, flexShrink: 0, display: 'inline-block' }} />
        )}
        <span
          className={cn(
            'font-onest text-foreground truncate text-[14px] leading-4.5',
            isBold ? 'font-semibold' : 'font-normal',
            isGray && !isBold && 'text-muted-foreground'
          )}
        >
          {label}
        </span>
      </div>
      <div className="w-9 shrink-0 text-right">
        <span
          className={cn(
            'font-onest text-[14px] leading-4.5 font-medium',
            isBold
              ? 'text-foreground'
              : dotColor === BILLABLE_COLOR
                ? 'text-[#4B8A67]'
                : 'text-foreground',
            isGray && !isBold && 'text-muted-foreground'
          )}
        >
          {percent}%
        </span>
      </div>
      <div className="ml-3 w-18 shrink-0 text-right">
        <span
          className={cn(
            'font-onest text-[14px] leading-4.5 font-medium',
            isBold
              ? 'text-foreground'
              : dotColor === BILLABLE_COLOR
                ? 'text-[#4B8A67]'
                : 'text-foreground',
            isGray && !isBold && 'text-muted-foreground'
          )}
        >
          [{formatHoursFixed(hours)}]
        </span>
      </div>
    </div>
  );
}

export function EmployedTimeProgressBar({
  totalHours,
  billableHours,
  nonBillableHours,
  ptoHours,
  totalMonthWorkingHours,
}: EmployedTimeProgressBarProps) {
  const [open, setOpen] = useState(false);
  const [tooltipStyle, setTooltipStyle] = useState<React.CSSProperties>({});
  const anchorRef = useRef<HTMLDivElement>(null);
  const isTouchRef = useRef(false);

  const percent = totalMonthWorkingHours > 0 ? (totalHours / totalMonthWorkingHours) * 100 : 0;

  const TOOLTIP_WIDTH = 260;

  function computeTooltipPosition() {
    if (!anchorRef.current) return;
    const rect = anchorRef.current.getBoundingClientRect();
    let left = rect.left + rect.width / 2 - TOOLTIP_WIDTH / 2;
    const minLeft = 8;
    const maxLeft = window.innerWidth - TOOLTIP_WIDTH - 8;
    left = Math.max(minLeft, Math.min(left, maxLeft));
    const top = rect.top - 8;
    setTooltipStyle({ position: 'fixed', top, left, width: TOOLTIP_WIDTH, zIndex: 9999 });
  }

  const segments = buildSegments(
    percent,
    billableHours,
    nonBillableHours,
    totalMonthWorkingHours,
    ptoHours
  );

  const {
    totalPercentRounded,
    totalDisplayHours,
    billablePercentRounded,
    billableDisplayHours,
    nonBillablePercentRounded,
    nonBillableDisplayHours,
    untrackedPercentRounded,
    untrackedDisplayHours,
    overtimePercentRounded,
    overtimeDisplayHours,
    isOver,
  } = computeEmployedTime(
    totalHours,
    billableHours,
    nonBillableHours,
    totalMonthWorkingHours,
    ptoHours
  );

  const tooltipContent = (
    <div className="flex w-full flex-col items-center gap-2 p-[12px_16px]">
      <div className="flex w-full flex-col items-start gap-3">
        <div className="flex w-full flex-col items-start gap-2">
          <TooltipRow
            dotColor={BILLABLE_COLOR}
            label={BILLABLE_LABEL}
            percent={billablePercentRounded}
            hours={billableDisplayHours}
          />
          <TooltipRow
            dotColor={NON_BILLABLE_COLOR}
            label={NON_BILLABLE_LABEL}
            percent={nonBillablePercentRounded}
            hours={nonBillableDisplayHours}
          />
          {isOver ? (
            <TooltipRow
              dotColor={OVERTIME_COLOR}
              label={OVERTIME_LABEL}
              percent={overtimePercentRounded}
              hours={overtimeDisplayHours}
            />
          ) : untrackedDisplayHours > 0 ? (
            <TooltipRow
              dotColor={UNTRACKED_COLOR}
              label={UNTRACKED_LABEL}
              percent={untrackedPercentRounded}
              hours={untrackedDisplayHours}
              dotBorder={true}
            />
          ) : null}
        </div>
        <div className="border-border w-full border-t border-dashed" />
        <TooltipRow
          label={TOTAL_LABEL}
          percent={totalPercentRounded}
          hours={totalDisplayHours}
          isBold={true}
        />
      </div>
    </div>
  );

  const barContent = (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <span
        className={cn(
          'font-onest shrink-0 text-[14px] leading-4.5 font-medium tabular-nums',
          isOver ? 'text-[#D95B5B]' : 'text-foreground'
        )}
      >
        {totalPercentRounded}%
      </span>
      <div className="bg-muted relative flex h-2 flex-1 items-stretch gap-0.5">
        {segments.map((seg, i) => (
          <div
            key={i}
            className="h-full rounded-[2px]"
            style={{
              width: `${seg.widthPercent}%`,
              backgroundColor: seg.color,
              flexShrink: 0,
            }}
          />
        ))}
      </div>
    </div>
  );

  return (
    <div
      ref={anchorRef}
      className="relative flex w-full cursor-pointer items-center gap-2"
      onTouchStart={e => {
        e.preventDefault();
        isTouchRef.current = true;
        computeTooltipPosition();
        setOpen(prev => !prev);
      }}
      onClick={() => {
        if (!isTouchRef.current) return;
      }}
      onMouseEnter={() => {
        if (!isTouchRef.current) {
          computeTooltipPosition();
          setOpen(true);
        }
      }}
      onMouseLeave={() => {
        if (!isTouchRef.current) setOpen(false);
      }}
    >
      {barContent}

      {open &&
        createPortal(
          <div
            className="border-border bg-popover -translate-y-full rounded-xl border shadow-md"
            style={tooltipStyle}
            onMouseEnter={() => {
              if (!isTouchRef.current) setOpen(true);
            }}
            onMouseLeave={() => {
              if (!isTouchRef.current) setOpen(false);
            }}
          >
            {tooltipContent}
          </div>,
          document.body
        )}
    </div>
  );
}
