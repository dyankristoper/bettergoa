import { Fragment } from 'react';

import { useNavigate } from 'react-router-dom';

import { MapPin } from 'lucide-react';

import { Badge } from '@/components/ui/Badge';
import { PaginationControls } from '@/components/ui/Pagination';

import { formatPesoAdaptive } from '@/lib/format';
import { DPWHProject } from '@/lib/meilisearch';
import { splitAtBreakpoints } from '@/lib/stringUtils';

// Helper function to get badge variant based on status
const getStatusBadgeVariant = (
  status: string | undefined
): 'success' | 'warning' | 'error' | 'slate' | 'primary' | 'yellow' => {
  switch (status) {
    case 'Completed':
      return 'success';
    case 'On-Going':
      return 'primary';
    case 'For Procurement':
      return 'yellow';
    case 'Not Yet Started':
      return 'slate';
    case 'Terminated':
      return 'error';
    default:
      return 'slate';
  }
};

// Helper function to get badge variant based on category
const getCategoryBadgeVariant = (
  category: string
): 'primary' | 'secondary' | 'warning' | 'success' => {
  const cat = category.toLowerCase();
  if (cat.includes('road') || cat.includes('bridge') || cat.includes('flood'))
    return 'primary';
  if (
    cat.includes('building') ||
    cat.includes('school') ||
    cat.includes('health')
  )
    return 'secondary';
  if (cat.includes('water') || cat.includes('drainage')) return 'success';
  return 'warning';
};

// Browsers would break "K0488+(-165)" between the plus sign and the bracket.
const keepPlusBracket = (text: string) =>
  text.split(/(\+\()/).map((piece, index) =>
    index % 2 ? (
      <span key={index} className='whitespace-nowrap'>
        {piece}
      </span>
    ) : (
      piece
    )
  );

interface ProjectTableProps {
  /** Projects on the current page. */
  items: DPWHProject[];
  totalItems: number;
  currentPage: number;
  totalPages: number;
  resultsPerPage: number;
  onPageChange: (page: number) => void;
  onResultsPerPageChange: (limit: number) => void;
  /** Shown when a record names no municipality. */
  locationFallback: string;
}

export default function ProjectTable({
  items,
  totalItems,
  currentPage,
  totalPages,
  resultsPerPage,
  onPageChange,
  onResultsPerPageChange,
  locationFallback,
}: ProjectTableProps) {
  const navigate = useNavigate();

  return (
    <div className='border-kapwa-border-weak bg-kapwa-bg-surface overflow-hidden rounded-xl border shadow-sm'>
      <div className='overflow-x-auto'>
        <table className='w-full text-left text-sm'>
          <thead className='border-kapwa-border-weak bg-kapwa-bg-surface-raised text-kapwa-text-support border-b text-xs font-bold tracking-wider uppercase'>
            <tr>
              <th className='hidden w-32 px-3 py-4 md:table-cell lg:px-6'>
                Contract ID
              </th>
              <th className='px-3 py-3 sm:px-6 sm:py-4 md:px-3 lg:px-6'>
                Description
              </th>
              <th className='hidden px-3 py-4 text-right md:table-cell lg:px-6'>
                Budget
              </th>
              <th className='hidden px-6 py-4 text-center lg:table-cell'>
                Progress
              </th>
              <th className='hidden px-3 py-4 text-center md:table-cell lg:px-6'>
                Status
              </th>
            </tr>
          </thead>
          <tbody className='divide-y divide-kapwa-border-weak'>
            {items.map(item => {
              const budget = formatPesoAdaptive(item.budget).fullString;
              const status =
                item.status ||
                (item.progress >= 100 ? 'Completed' : 'On-Going');
              // Shown in its own column from md up, under the description below.
              const statusBadge = (
                <Badge
                  variant={getStatusBadgeVariant(status)}
                  className='whitespace-nowrap text-[10px]'
                >
                  {status}
                </Badge>
              );

              return (
                <tr
                  key={item.contractId}
                  onClick={() =>
                    navigate(`/transparency/infrastructure/${item.contractId}`)
                  }
                  className='group hover:bg-kapwa-bg-surface-raised/50 cursor-pointer transition-colors'
                >
                  <td className='group-hover:text-kapwa-text-brand text-kapwa-text-support hidden px-3 py-4 font-mono text-xs transition-colors md:table-cell lg:px-6'>
                    {item.contractId}
                  </td>
                  <td className='px-3 py-3 sm:px-6 sm:py-4 md:px-3 lg:px-6'>
                    <p
                      title={item.description}
                      className='group-hover:text-kapwa-text-brand text-kapwa-text-strong mb-1 line-clamp-3 leading-snug font-bold break-words transition-colors md:line-clamp-2 md:min-w-60'
                    >
                      {splitAtBreakpoints(item.description).map(
                        (part, index) => (
                          <Fragment key={index}>
                            {index > 0 && <wbr />}
                            {keepPlusBracket(part)}
                          </Fragment>
                        )
                      )}
                    </p>
                    <div className='flex flex-wrap items-center gap-2'>
                      <Badge
                        variant={getCategoryBadgeVariant(item.category)}
                        className='max-w-full text-xs sm:h-4 sm:px-1.5 sm:py-0'
                      >
                        <span className='truncate max-w-[100px] sm:max-w-[150px]'>
                          {item.category}
                        </span>
                      </Badge>
                      <span className='text-kapwa-text-support flex items-center gap-1 text-xs'>
                        <MapPin className='text-kapwa-text-support h-3 w-3 shrink-0' />
                        <span>
                          {item.location.barangay
                            ? `${item.location.barangay}, `
                            : ''}
                          {item.location.municipality || locationFallback}
                        </span>
                      </span>
                    </div>
                    <div className='mt-2 flex flex-wrap items-center justify-between gap-2 md:hidden'>
                      <span className='text-kapwa-text-strong font-mono font-bold whitespace-nowrap'>
                        {budget}
                      </span>
                      {statusBadge}
                    </div>
                  </td>
                  <td className='text-kapwa-text-strong hidden px-3 py-4 text-right font-mono font-bold whitespace-nowrap md:table-cell lg:px-6'>
                    {budget}
                  </td>
                  <td className='hidden w-32 px-6 py-4 text-center lg:table-cell'>
                    <div className='flex flex-col items-center'>
                      <span className='text-kapwa-text-support mb-1 text-xs font-bold'>
                        {item.progress.toFixed(1)}%
                      </span>
                      <div className='bg-kapwa-bg-hover h-1.5 w-full overflow-hidden rounded-xl'>
                        <div
                          className={`h-full ${item.progress >= 100 ? 'bg-kapwa-bg-success-weak' : 'bg-kapwa-bg-brand-weak'}`}
                          style={{
                            width: `${Math.min(item.progress, 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className='hidden px-3 py-4 text-center md:table-cell lg:px-6'>
                    {statusBadge}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        resultsPerPage={resultsPerPage}
        totalItems={totalItems}
        onPageChange={onPageChange}
        onResultsPerPageChange={onResultsPerPageChange}
      />
    </div>
  );
}
