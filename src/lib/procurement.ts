import { format, isValid, parseISO } from 'date-fns';

import type { PhilgepsDoc } from './meilisearch';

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

/** Totals of the records listed, so they always agree with the list. */
export function summarizeContracts(records: PhilgepsDoc[]) {
  // The search index returns amounts as text.
  const totalValue = records.reduce(
    (sum, record) => sum + (Number(record.contract_amount) || 0),
    0
  );
  const sectors = new Set(
    records.map(record => record.business_category).filter(Boolean)
  );

  return {
    count: records.length,
    totalValue,
    averageValue: records.length > 0 ? totalValue / records.length : 0,
    sectorCount: sectors.size,
  };
}

// A spreadsheet can run a cell that starts like this as a formula.
const FORMULA_START = /^(\s*[=+\-@]|[\t\r])/;

function textCell(value: string | undefined): string {
  const text = value ?? '';
  const safe = FORMULA_START.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * CSV of the contracts, for Excel and Google Sheets. Leaves out award_status:
 * it is not the progress of the contract.
 */
export function buildContractsCsv(records: PhilgepsDoc[]): string {
  const header = ['Reference', 'Title', 'Awardee', 'Amount', 'Date'];
  const rows = records.map(record => [
    textCell(record.reference_id),
    textCell(record.notice_title),
    textCell(record.awardee_name),
    Number.isFinite(Number(record.contract_amount))
      ? String(Number(record.contract_amount))
      : '',
    textCell(record.award_date),
  ]);
  const lines = [header, ...rows].map(cells => cells.join(','));
  // The byte order mark makes Excel read the file as UTF-8.
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}
