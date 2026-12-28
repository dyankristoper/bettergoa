import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  showFinancialReports,
  showStandingCommittees,
} from './dataAvailability';
import { hasFinancialData, hasStandingCommittees } from './dataChecks.js';

const readPublic = (file: string) =>
  fs.readFileSync(path.resolve(__dirname, '../../public', file), 'utf8');

describe('hasFinancialData', () => {
  it('is false with no quarters or only an unnamed period', () => {
    expect(hasFinancialData([])).toBe(false);
    expect(hasFinancialData([{ period: '' }, { period: '  ' }, {}])).toBe(
      false
    );
  });

  it('is true once a quarter names its period', () => {
    expect(hasFinancialData([{ period: '' }, { period: 'Q1 2026' }])).toBe(
      true
    );
  });
});

describe('hasStandingCommittees', () => {
  it('is false without committees on the Sangguniang Bayan', () => {
    expect(hasStandingCommittees([])).toBe(false);
    expect(hasStandingCommittees([{ slug: 'sangguniang-bayan' }])).toBe(false);
    expect(
      hasStandingCommittees([
        { slug: 'sangguniang-bayan', permanent_committees: [] },
      ])
    ).toBe(false);
  });

  it('is true when the Sangguniang Bayan lists a committee', () => {
    expect(
      hasStandingCommittees([
        { slug: 'sangguniang-bayan', permanent_committees: [{}] },
      ])
    ).toBe(true);
  });
});

// These files are committed. When this fails after a data change, run
// `npm run generate:sitemap` and `node scripts/generate-llms-txt.js`.
describe('committed sitemap.xml and llms.txt match the data', () => {
  it('lists Financial Reports only when there are figures', () => {
    for (const file of ['sitemap.xml', 'llms.txt']) {
      expect(readPublic(file).includes('/transparency/financial'), file).toBe(
        showFinancialReports()
      );
    }
    expect(readPublic('llms.txt').includes('financial reports')).toBe(
      showFinancialReports()
    );
  });

  it('lists Standing Committees only when there are committees', () => {
    expect(
      readPublic('sitemap.xml').includes('/elected-officials/committees')
    ).toBe(showStandingCommittees());
  });

  it('never lists the reference implementation', () => {
    for (const file of ['sitemap.xml', 'llms.txt']) {
      expect(readPublic(file)).not.toContain('reference-implementation');
    }
  });
});
