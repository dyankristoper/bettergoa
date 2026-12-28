import { format, isValid, parseISO } from 'date-fns';

function formatMonth(awardDate: string | undefined): string | null {
  if (!awardDate) return null;
  // Search records use "YYYY-MM-DD HH:mm:ss"; parseISO accepts the space.
  const date = parseISO(awardDate);
  return isValid(date) ? format(date, 'MMMM yyyy') : null;
}

/** "October 2011 to March 2022", or null when either date is unknown. */
export function formatAwardDateRange(
  oldest: string | undefined,
  newest: string | undefined
): string | null {
  const from = formatMonth(oldest);
  const to = formatMonth(newest);
  if (!from || !to) return null;
  return from === to ? from : `${from} to ${to}`;
}
