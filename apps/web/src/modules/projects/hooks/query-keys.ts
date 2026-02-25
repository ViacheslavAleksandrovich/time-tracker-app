export const projectQueryKeys = {
  all: ['projects'] as const,
  my: () => [...projectQueryKeys.all, 'my'] as const,
  details: (id: string) => [...projectQueryKeys.all, 'details', id] as const,
} as const;
