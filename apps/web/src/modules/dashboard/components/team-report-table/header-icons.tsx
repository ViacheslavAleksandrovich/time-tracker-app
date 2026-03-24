const icon = (src: string) => (
  <img src={src} alt="" aria-hidden="true" className="size-3.5 shrink-0" />
);

export const COLUMN_ICON = {
  employee: icon('/employee-icon.svg'),
  projects: icon('/projects-icon.svg'),
  total: icon('/total-icon.svg'),
  employedTime: icon('/employed-time-percent-icon.svg'),
  ptoHours: icon('/pto-hours-icon.svg'),
  pm: icon('/pm-icon.svg'),
  format: icon('/format-icon.svg'),
  perProjectTotal: icon('/per-project-total-icon.svg'),
} as const;
