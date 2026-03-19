import { useRef, useState } from 'react';

import { Popover, PopoverContent, PopoverTrigger } from '@ui/popover';

import { cn } from '@lib/utils';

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
  percent: number;
  billableHours: number;
  nonBillableHours: number;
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
  totalMonthWorkingHours: number
): SegmentInfo[] {
  if (totalMonthWorkingHours <= 0) return [{ color: UNTRACKED_COLOR, widthPercent: 100 }];

  if (percent <= 0) {
    return [{ color: UNTRACKED_COLOR, widthPercent: 100 }];
  }

  const totalTrackedHours = billableHours + nonBillableHours;

  if (percent <= 100) {
    const billablePercent = (billableHours / totalMonthWorkingHours) * 100;
    const nonBillablePercent = (nonBillableHours / totalMonthWorkingHours) * 100;
    const untrackedPercent = Math.max(0, 100 - billablePercent - nonBillablePercent);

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
  return `${hours % 1 === 0 ? hours.toFixed(0) : hours.toFixed(1)}h`;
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
      <div className="flex w-24 shrink-0 items-center gap-[6px]">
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
            'font-onest text-[14px] leading-[18px] text-[#1F1F1F]',
            isBold ? 'font-semibold' : 'font-normal',
            isGray && !isBold && 'text-[#9B9B9B]'
          )}
        >
          {label}
        </span>
      </div>
      <div className="w-9 shrink-0 text-right">
        <span
          className={cn(
            'font-onest text-[14px] leading-[18px] font-medium',
            isBold
              ? 'text-[#1F1F1F]'
              : dotColor === BILLABLE_COLOR
                ? 'text-[#4B8A67]'
                : 'text-[#1F1F1F]',
            isGray && !isBold && 'text-[#9B9B9B]'
          )}
        >
          {percent}%
        </span>
      </div>
      <div className="ml-5 w-14 shrink-0">
        <span
          className={cn(
            'font-onest text-[14px] leading-[18px] font-medium',
            isBold
              ? 'text-[#1F1F1F]'
              : dotColor === BILLABLE_COLOR
                ? 'text-[#4B8A67]'
                : 'text-[#1F1F1F]',
            isGray && !isBold && 'text-[#9B9B9B]'
          )}
        >
          [{formatHoursFixed(hours)}]
        </span>
      </div>
    </div>
  );
}

export function EmployedTimeProgressBar({
  percent,
  billableHours,
  nonBillableHours,
  totalMonthWorkingHours,
}: EmployedTimeProgressBarProps) {
  const [open, setOpen] = useState(false);
  const isTouchRef = useRef(false);
  const isOver = percent > 100;

  const segments = buildSegments(percent, billableHours, nonBillableHours, totalMonthWorkingHours);

  const billablePercent =
    totalMonthWorkingHours > 0 ? Math.round((billableHours / totalMonthWorkingHours) * 100) : 0;
  const nonBillablePercent =
    totalMonthWorkingHours > 0 ? Math.round((nonBillableHours / totalMonthWorkingHours) * 100) : 0;
  const totalTrackedHours = billableHours + nonBillableHours;
  const untrackedHours = Math.max(0, totalMonthWorkingHours - totalTrackedHours);
  const untrackedPercent =
    totalMonthWorkingHours > 0 ? Math.round((untrackedHours / totalMonthWorkingHours) * 100) : 100;
  const overtimeHours = isOver ? Math.max(0, totalTrackedHours - totalMonthWorkingHours) : 0;
  const overtimePercent = isOver ? Math.round((overtimeHours / totalMonthWorkingHours) * 100) : 0;
  const totalDisplayHours = totalTrackedHours;

  const tooltipContent = (
    <div className="flex flex-col items-center gap-[8px] p-[12px_16px]" style={{ width: 260 }}>
      <div className="flex w-full flex-col items-start gap-[12px]">
        <div className="flex w-full flex-col items-start gap-[8px]">
          <TooltipRow
            dotColor={BILLABLE_COLOR}
            label={BILLABLE_LABEL}
            percent={billablePercent}
            hours={billableHours}
          />
          <TooltipRow
            dotColor={NON_BILLABLE_COLOR}
            label={NON_BILLABLE_LABEL}
            percent={nonBillablePercent}
            hours={nonBillableHours}
          />
          {isOver ? (
            <TooltipRow
              dotColor={OVERTIME_COLOR}
              label={OVERTIME_LABEL}
              percent={overtimePercent}
              hours={overtimeHours}
            />
          ) : untrackedHours > 0 ? (
            <TooltipRow
              dotColor={UNTRACKED_COLOR}
              label={UNTRACKED_LABEL}
              percent={untrackedPercent}
              hours={untrackedHours}
              dotBorder={true}
            />
          ) : null}
        </div>
        <div className="w-full border-t border-dashed border-[#D2D2D2]" />
        <TooltipRow label={TOTAL_LABEL} percent={percent} hours={totalDisplayHours} isBold={true} />
      </div>
    </div>
  );

  const barContent = (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <span
        className={cn(
          'font-onest shrink-0 text-[14px] leading-[18px] font-medium tabular-nums',
          isOver ? 'text-[#D95B5B]' : 'text-[#1F1F1F]'
        )}
      >
        {percent}%
      </span>
      <div
        className="relative flex h-2 flex-1 items-stretch gap-0.5"
        style={{ backgroundColor: UNTRACKED_COLOR }}
      >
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
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className="flex w-full cursor-pointer items-center gap-2"
          type="button"
          onTouchStart={() => {
            isTouchRef.current = true;
          }}
          onClick={() => {
            if (isTouchRef.current) {
              setOpen(prev => !prev);
            }
          }}
          onMouseEnter={() => {
            if (!isTouchRef.current) setOpen(true);
          }}
          onMouseLeave={() => {
            if (!isTouchRef.current) setOpen(false);
          }}
        >
          {barContent}
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="rounded-xl border border-[#EEEEEE] bg-white p-0 shadow-md"
        style={{ width: 260 }}
        onMouseEnter={() => {
          if (!isTouchRef.current) setOpen(true);
        }}
        onMouseLeave={() => {
          if (!isTouchRef.current) setOpen(false);
        }}
        side="top"
        align="center"
        sideOffset={8}
      >
        {tooltipContent}
      </PopoverContent>
    </Popover>
  );
}
