/**
 * Checks for whether a page has real data to show. Plain JavaScript so that the
 * app and the sitemap and llms.txt scripts share one rule.
 */

/** A quarter counts only once it names its reporting period. */
export function isReportedQuarter(quarter) {
  return typeof quarter?.period === 'string' && quarter.period.trim() !== '';
}

export function hasFinancialData(quarters) {
  return quarters.some(isReportedQuarter);
}

export function hasStandingCommittees(legislativeBodies) {
  const council = legislativeBodies.find(
    body => body.slug === 'sangguniang-bayan'
  );
  return (council?.permanent_committees?.length ?? 0) > 0;
}
