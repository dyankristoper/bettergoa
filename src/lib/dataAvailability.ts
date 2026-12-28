import { hasFinancialData, hasStandingCommittees } from '@/lib/dataChecks.js';

import legislative from '@/data/directory/legislative.json';
import sre from '@/data/transparency/sre.json';

/** Whether to link to Financial Reports. */
export const showFinancialReports = () => hasFinancialData(sre);

/** Whether to link to Standing Committees. */
export const showStandingCommittees = () => hasStandingCommittees(legislative);
