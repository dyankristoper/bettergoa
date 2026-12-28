export function isReportedQuarter(quarter: { period?: string }): boolean;

export function hasFinancialData(quarters: { period?: string }[]): boolean;

export function hasStandingCommittees(
  legislativeBodies: { slug?: string; permanent_committees?: unknown[] }[]
): boolean;
