import { Clock } from 'lucide-react';

interface TrackHoursButtonProps {
  onClick?: () => void;
  disabled?: boolean;
}

export function TrackHoursButton({ onClick, disabled = false }: TrackHoursButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#4E916B] px-4 shadow-[0px_1px_2px_rgba(16,24,40,0.05)] hover:bg-[#3d7557] disabled:cursor-not-allowed disabled:opacity-50 sm:w-45.5"
    >
      <Clock className="size-5 text-white" />
      <span className="font-exo2 text-[14px] leading-4.25 font-medium text-white">Track Hours</span>
    </button>
  );
}
