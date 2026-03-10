export const timeLogQueryKeys = {
  all: ['time-logs'] as const,
  my: () => [...timeLogQueryKeys.all, 'my'] as const,
  myWeek: (from: string, to: string) => [...timeLogQueryKeys.my(), from, to] as const,
} as const;
