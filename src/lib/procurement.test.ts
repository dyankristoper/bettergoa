import { describe, expect, it } from 'vitest';

import type { PhilgepsDoc } from './meilisearch';
import {
  buildContractsCsv,
  formatAwardDateRange,
  summarizeContracts,
} from './procurement';

const contract = (fields: Partial<PhilgepsDoc>) =>
  ({
    reference_id: '',
    notice_title: 'Road works',
    awardee_name: 'Builder',
    contract_amount: 100,
    award_date: '2022-03-23 00:00:00',
    award_status: 'active',
    business_category: 'Construction Projects',
    ...fields,
  }) as PhilgepsDoc;

describe('formatAwardDateRange', () => {
  it('names the months of the oldest and newest award', () => {
    expect(
      formatAwardDateRange('2011-10-03 00:00:00', '2022-03-23 00:00:00')
    ).toBe('October 2011 to March 2022');
  });

  it('names a single month once', () => {
    expect(formatAwardDateRange('2022-03-01', '2022-03-23')).toBe('March 2022');
  });

  it('is null when a date is missing or unreadable', () => {
    expect(formatAwardDateRange(undefined, '2022-03-23')).toBeNull();
    expect(formatAwardDateRange('2022-03-23', '')).toBeNull();
    expect(formatAwardDateRange('soon', '2022-03-23')).toBeNull();
  });
});

describe('summarizeContracts', () => {
  it('totals amounts given as text and counts each sector once', () => {
    const records = [
      contract({ contract_amount: '100.5' as unknown as number }),
      contract({ contract_amount: 200 }),
      contract({ contract_amount: 0, business_category: 'Food Stuff' }),
      contract({ contract_amount: 99.5, business_category: '' }),
    ];

    expect(summarizeContracts(records)).toEqual({
      count: 4,
      totalValue: 400,
      averageValue: 100,
      sectorCount: 2,
    });
  });

  it('is all zero for no records', () => {
    expect(summarizeContracts([])).toEqual({
      count: 0,
      totalValue: 0,
      averageValue: 0,
      sectorCount: 0,
    });
  });
});

describe('buildContractsCsv', () => {
  const firstRow = (fields: Partial<PhilgepsDoc>) =>
    buildContractsCsv([contract(fields)]).split('\r\n')[1];

  it('starts with a byte order mark and a header without a status', () => {
    expect(buildContractsCsv([])).toBe(
      '\uFEFFReference,Title,Awardee,Amount,Date\r\n'
    );
  });

  it('writes one line per contract', () => {
    const csv = buildContractsCsv(
      Array.from({ length: 135 }, () => contract({}))
    );

    expect(csv.trimEnd().split('\r\n')).toHaveLength(136);
  });

  it('keeps commas, quotes, line breaks and ñ inside their cell', () => {
    expect(
      buildContractsCsv([
        contract({
          notice_title: 'Repair, "Phase 2"\nPeñafrancia',
          awardee_name: 'Niño & Co.',
          contract_amount: '2971704.4' as unknown as number,
        }),
      ])
    ).toContain(
      '"","Repair, ""Phase 2""\nPeñafrancia","Niño & Co.",2971704.4,"2022-03-23 00:00:00"'
    );
  });

  it.each(['=1+1', '+63', '-5', '@SUM(A1)', '  =1+1', '\t=1+1'])(
    'stops %j from running as a formula',
    value => {
      expect(firstRow({ notice_title: value })).toContain(`"'${value}"`);
    }
  );

  it('leaves the amount empty when it is not a number', () => {
    expect(
      firstRow({ contract_amount: '=1+1' as unknown as number })
    ).toContain('"Builder",,');
  });
});
