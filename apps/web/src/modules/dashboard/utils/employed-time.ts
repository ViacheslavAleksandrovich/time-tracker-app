export function computeEmployedTime(
  totalHours: number,
  billableHours: number,
  nonBillableHours: number,
  totalMonthWorkingHours: number,
  ptoHours: number = 0
) {
  if (totalMonthWorkingHours <= 0) {
    return {
      totalPercentRounded: 0,
      totalDisplayHours: 0,
      billablePercentRounded: 0,
      billableDisplayHours: 0,
      nonBillablePercentRounded: 0,
      nonBillableDisplayHours: 0,
      untrackedPercentRounded: 100,
      untrackedDisplayHours: 0,
      overtimePercentRounded: 0,
      overtimeDisplayHours: 0,
      isOver: false,
    };
  }

  const percent = (totalHours / totalMonthWorkingHours) * 100;
  const isOver = percent > 100;

  const totalTrackedHours = billableHours + nonBillableHours;
  const overtimeHoursRaw = isOver ? Math.max(0, totalTrackedHours - totalMonthWorkingHours) : 0;
  const billableInNormHours = Math.max(0, billableHours - overtimeHoursRaw);

  const billablePercentRounded = Math.round((billableInNormHours / totalMonthWorkingHours) * 100);
  const nonBillablePercentRounded = Math.round((nonBillableHours / totalMonthWorkingHours) * 100);
  const untrackedHoursRaw = Math.max(0, totalMonthWorkingHours - totalTrackedHours - ptoHours);
  const untrackedPercentRounded = Math.round((untrackedHoursRaw / totalMonthWorkingHours) * 100);
  const overtimePercentRounded = isOver
    ? Math.round((overtimeHoursRaw / totalMonthWorkingHours) * 100)
    : 0;

  const totalPercentRounded = isOver
    ? billablePercentRounded + nonBillablePercentRounded + overtimePercentRounded
    : billablePercentRounded + nonBillablePercentRounded;

  return {
    totalPercentRounded,
    totalDisplayHours: (totalPercentRounded / 100) * totalMonthWorkingHours,
    billablePercentRounded,
    billableDisplayHours: (billablePercentRounded / 100) * totalMonthWorkingHours,
    nonBillablePercentRounded,
    nonBillableDisplayHours: (nonBillablePercentRounded / 100) * totalMonthWorkingHours,
    untrackedPercentRounded,
    untrackedDisplayHours: (untrackedPercentRounded / 100) * totalMonthWorkingHours,
    overtimePercentRounded,
    overtimeDisplayHours: (overtimePercentRounded / 100) * totalMonthWorkingHours,
    isOver,
  };
}
