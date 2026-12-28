import { useMemo, useState } from 'react';

import { Button } from '@bettergov/kapwa/button';
import {
  AlertCircle,
  BarChart3,
  Briefcase,
  Building2,
  Download,
  ExternalLink,
  FileText,
  Search,
  Tags,
  TrendingUp,
} from 'lucide-react';

import { StatCard } from '@/components/ui/StatCard';
import { ModuleHeader } from '@/components/layout/PageLayouts';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { PaginationControls } from '@/components/ui/Pagination';
import SearchInput from '@/components/ui/SearchInput';

import { useAwardDateRange } from '@/hooks/useAwardDateRange';
import {
  RESULT_LIMIT,
  useProcurementSearch,
} from '@/hooks/useProcurementSearch';

import { formatPesoAdaptive } from '@/lib/format';
import { config } from '@/lib/lguConfig';
import { lguLabels } from '@/lib/lguLabels';
import { buildContractsCsv, summarizeContracts } from '@/lib/procurement';

import { usePagination } from '../components/usePagination';

export default function ProcurementPage() {
  const [query, setQuery] = useState('');

  // Constants
  const ORG_NAME = config.transparency.procurement.organizationName;
  const ORG_FILTER = `organization_name = "${ORG_NAME}"`;
  const orgDashboardUrl = `${config.transparency.procurement.externalDashboard}${encodeURIComponent(ORG_NAME)}`;
  const awardDateRange = useAwardDateRange(ORG_FILTER);

  // Helper function to get badge variant based on business category
  const getBusinessCategoryBadgeVariant = (
    category: string | undefined
  ): 'primary' | 'secondary' | 'warning' | 'success' | 'slate' => {
    if (!category) return 'slate';
    const cat = category.toLowerCase();
    if (
      cat.includes('construction') ||
      cat.includes('infrastructure') ||
      cat.includes('building')
    )
      return 'primary';
    if (
      cat.includes('service') ||
      cat.includes('consultancy') ||
      cat.includes('professional')
    )
      return 'secondary';
    if (
      cat.includes('supply') ||
      cat.includes('material') ||
      cat.includes('equipment')
    )
      return 'success';
    if (
      cat.includes('maintenance') ||
      cat.includes('repair') ||
      cat.includes('contract')
    )
      return 'warning';
    return 'primary';
  };

  // --- Data ---
  // Every match is fetched once: the totals and the CSV need all of them.
  const { records, loading, error } = useProcurementSearch(query, ORG_FILTER);
  const pages = usePagination(records);
  const stats = useMemo(() => summarizeContracts(records), [records]);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    pages.onPageChange(1);
  };

  // --- Helpers ---
  const formatDate = (dateStr: string) =>
    dateStr
      ? new Date(dateStr).toLocaleDateString('en-PH', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : '-';

  const downloadCSV = () => {
    const blob = new Blob([buildContractsCsv(records)], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `philgeps-search-results.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className='animate-in fade-in mx-auto max-w-full space-y-8 px-4 pb-20 duration-500 md:px-8'>
      <ModuleHeader
        titleAs='h1'
        title='Procurement Transparency'
        description={[
          `Bids and awards of the ${lguLabels.fullName}.`,
          awardDateRange && `Records cover awards from ${awardDateRange}.`,
          'Source: PhilGEPS records via BetterGov.ph.',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div className='flex w-full flex-col items-center gap-4 md:w-auto md:flex-row'>
          <SearchInput
            value={query}
            onChangeValue={handleQueryChange}
            placeholder='Search contracts...'
            className='w-full md:w-80'
          />
          <div className='flex shrink-0 gap-2'>
            <Button
              variant='outline'
              onClick={downloadCSV}
              disabled={records.length === 0}
              className='h-11 px-3'
              title='Download CSV'
            >
              <Download className='h-4 w-4' />
            </Button>
          </div>
        </div>
      </ModuleHeader>

      {/* --- STATS GRID --- */}
      <div className='grid grid-cols-2 gap-4 lg:grid-cols-4'>
        <StatCard
          loading={loading}
          icon={Tags}
          label='Categories'
          value={error ? 'N/A' : stats.sectorCount}
          subtext='Business Sectors'
          iconBg='bg-kapwa-bg-surface-raised text-kapwa-text-strong'
        />

        <StatCard
          loading={loading}
          icon={Briefcase}
          label='Total Value'
          value={
            error ? 'N/A' : formatPesoAdaptive(stats.totalValue).fullString
          }
          subtext='Accumulated Contract Value'
          iconBg='bg-kapwa-green-50 text-kapwa-green-600'
        />

        <StatCard
          loading={loading}
          icon={TrendingUp}
          label='Average'
          value={
            error ? 'N/A' : formatPesoAdaptive(stats.averageValue).fullString
          }
          subtext='Per Contract'
          iconBg='bg-kapwa-bg-brand-weak text-kapwa-text-brand'
        />

        <StatCard
          loading={loading}
          icon={FileText}
          label='Volume'
          value={error ? 'N/A' : stats.count.toLocaleString()}
          subtext='Total Contracts'
          iconBg='bg-kapwa-bg-surface-raised text-kapwa-text-strong'
        />
      </div>

      {/* --- RESULTS TABLE --- */}
      {loading ? (
        <div className='space-y-4'>
          {[1, 2, 3, 4, 5].map(i => (
            <div
              key={i}
              className='bg-kapwa-bg-surface-raised h-16 animate-pulse rounded-xl'
            />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          title='Unavailable'
          message='Could not connect to transparency engine.'
          icon={AlertCircle}
        />
      ) : records.length === 0 ? (
        <EmptyState
          title='No Records Found'
          message='Try adjusting your search terms.'
          icon={Search}
        />
      ) : (
        <div className='border-kapwa-border-weak bg-kapwa-bg-surface overflow-hidden rounded-xl border shadow-sm'>
          {records.length === RESULT_LIMIT && (
            <p className='text-kapwa-text-support px-3 py-2 text-xs sm:px-6'>
              Only {RESULT_LIMIT.toLocaleString()} matches can be loaded. The
              list, totals and CSV cover those only.
            </p>
          )}
          <div className='overflow-x-auto'>
            <table className='w-full text-left text-sm'>
              <thead className='border-kapwa-border-weak bg-kapwa-bg-surface-raised text-kapwa-text-support border-b text-xs font-bold tracking-wider uppercase'>
                <tr>
                  <th className='hidden w-32 px-3 py-3 md:table-cell md:px-6 md:py-4'>
                    Ref ID
                  </th>
                  <th className='px-3 py-3 sm:px-6 sm:py-4'>Contract Title</th>
                  <th className='px-3 py-3 text-right sm:px-6 sm:py-4'>
                    Amount
                  </th>
                  <th className='hidden px-3 py-3 md:table-cell md:px-6 md:py-4'>
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y divide-kapwa-border-weak'>
                {pages.items.map(row => (
                  <tr
                    key={row.id}
                    className='group hover:bg-kapwa-bg-surface-raised/50 transition-colors'
                  >
                    <td className='group-hover:text-kapwa-text-brand text-kapwa-text-support hidden px-3 py-3 font-mono text-xs transition-colors md:table-cell md:px-6 md:py-4'>
                      {row.reference_id}
                    </td>
                    <td className='px-3 py-3 sm:px-6 sm:py-4'>
                      <p
                        className='text-kapwa-text-strong line-clamp-2 leading-snug font-bold'
                        title={row.notice_title}
                      >
                        {row.notice_title}
                      </p>
                      <div className='mt-1 flex flex-wrap items-center gap-2'>
                        <Badge
                          variant={getBusinessCategoryBadgeVariant(
                            row.business_category
                          )}
                          className='max-w-full text-xs sm:h-4 sm:px-1.5 sm:py-0'
                        >
                          <span className='truncate max-w-[100px] sm:max-w-[150px]'>
                            {row.business_category}
                          </span>
                        </Badge>
                        {row.awardee_name && (
                          <span
                            className='text-kapwa-text-support max-w-[150px] truncate text-xs sm:max-w-[200px]'
                            title={row.awardee_name}
                          >
                            • {row.awardee_name}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className='text-kapwa-text-strong px-3 py-3 text-right font-mono font-bold sm:px-6 sm:py-4'>
                      {formatPesoAdaptive(row.contract_amount).fullString}
                    </td>
                    <td className='text-kapwa-text-support hidden px-3 py-3 text-xs whitespace-nowrap md:table-cell md:px-6 md:py-4'>
                      {formatDate(row.award_date)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PaginationControls
            currentPage={pages.currentPage}
            totalPages={pages.totalPages}
            resultsPerPage={pages.resultsPerPage}
            totalItems={records.length}
            onPageChange={pages.onPageChange}
            onResultsPerPageChange={pages.onResultsPerPageChange}
          />
        </div>
      )}

      {/* --- EXTERNAL LINKS FOOTER --- */}
      <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
        {/* Link 1: Local Analytics */}
        <div className='hover:border-kapwa-border-brand border-kapwa-border-weak bg-kapwa-bg-surface flex h-full flex-col justify-between rounded-xl border p-6 shadow-sm transition-all'>
          <div className='mb-4 flex items-start gap-4'>
            <div className='bg-kapwa-bg-brand-weak text-kapwa-text-brand shrink-0 rounded-xl p-3'>
              <BarChart3 className='h-6 w-6' />
            </div>
            <div>
              <h4 className='text-kapwa-text-strong mb-1 font-bold'>
                Advanced Analytics
              </h4>
              <p className='text-kapwa-text-support text-xs leading-relaxed'>
                View detailed spending charts, top supplier breakdowns, and
                historical procurement trends for {lguLabels.name}.
              </p>
            </div>
          </div>
          <a
            href={orgDashboardUrl}
            target='_blank'
            rel='noreferrer'
            className='text-kapwa-text-inverse bg-kapwa-brand-600 hover:bg-kapwa-brand-700 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition-colors'
          >
            View {lguLabels.name} Charts <ExternalLink className='h-3 w-3' />
          </a>
        </div>

        {/* Link 2: National Comparison */}
        <div className='hover:border-kapwa-border-brand border-kapwa-border-weak bg-kapwa-bg-surface flex h-full flex-col justify-between rounded-xl border p-6 shadow-sm transition-all'>
          <div className='mb-4 flex items-start gap-4'>
            <div className='text-kapwa-text-inverse bg-kapwa-brand-600 shrink-0 rounded-xl p-3'>
              <Building2 className='h-6 w-6' />
            </div>
            <div>
              <h4 className='text-kapwa-text-strong mb-1 font-bold'>
                Transparency Dashboard
              </h4>
              <p className='text-kapwa-text-support text-xs leading-relaxed'>
                Access the full Philippine procurement database to compare local
                spending against national averages.
              </p>
            </div>
          </div>
          <a
            href='https://transparency.bettergov.ph/procurement'
            target='_blank'
            rel='noreferrer'
            className='text-kapwa-text-inverse bg-kapwa-brand-600 hover:bg-kapwa-brand-700 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition-colors'
          >
            View Dashboard <ExternalLink className='h-3 w-3' />
          </a>
        </div>
      </div>
    </div>
  );
}
