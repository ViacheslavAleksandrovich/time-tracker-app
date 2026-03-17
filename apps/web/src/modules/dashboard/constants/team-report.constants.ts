export const WORK_FORMAT_LABELS: Record<string, string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
};

export function formatHours(hours: number): string {
  if (hours === 0) return '0';
  return hours.toFixed(2);
}

export function formatHoursWithUnit(hours: number): string {
  if (hours === 0) return '0h';
  return `${hours.toFixed(2)}h`;
}
