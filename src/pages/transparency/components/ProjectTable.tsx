import { useNavigate } from 'react-router-dom';

import { MapPin } from 'lucide-react';

import { Badge } from '@/components/ui/Badge';
import { PaginationControls } from '@/components/ui/Pagination';

import { formatPesoAdaptive } from '@/lib/format';
import { DPWHProject } from '@/lib/meilisearch';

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
              <th className='hidden w-32 px-3 py-3 md:table-cell md:px-6 md:py-4'>
                Contract ID
              </th>
              <th className='px-3 py-3 sm:px-6 sm:py-4'>Description</th>
              <th className='px-3 py-3 text-right sm:px-6 sm:py-4'>Budget</th>
              <th className='hidden px-3 py-3 text-center md:table-cell md:px-6 md:py-4'>
                Progress
              </th>
              <th className='px-3 py-3 text-center sm:px-6 sm:py-4'>Status</th>
            </tr>
          </thead>
          <tbody className='divide-y divide-kapwa-border-weak'>
            {items.map(item => (
              <tr
                key={item.contractId}
                onClick={() =>
                  navigate(`/transparency/infrastructure/${item.contractId}`)
                }
                className='group hover:bg-kapwa-bg-surface-raised/50 cursor-pointer transition-colors'
              >
                <td className='group-hover:text-kapwa-text-brand text-kapwa-text-support hidden px-3 py-3 font-mono text-xs transition-colors md:table-cell md:px-6 md:py-4'>
                  {item.contractId}
                </td>
                <td className='px-3 py-3 sm:px-6 sm:py-4'>
                  <p className='group-hover:text-kapwa-text-brand text-kapwa-text-strong mb-1 line-clamp-2 leading-snug font-bold transition-colors'>
                    {item.description}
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
                      <span className='truncate'>
                        {item.location.barangay
                          ? `${item.location.barangay}, `
                          : ''}
                        {item.location.municipality || locationFallback}
                      </span>
                    </span>
                  </div>
                </td>
                <td className='text-kapwa-text-strong px-3 py-3 text-right font-mono font-bold sm:px-6 sm:py-4'>
                  {formatPesoAdaptive(item.budget).fullString}
                </td>
                <td className='hidden w-32 px-3 py-3 text-center md:table-cell md:px-6 md:py-4'>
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
                <td className='px-3 py-4 text-center sm:px-6'>
                  <Badge
                    variant={getStatusBadgeVariant(
                      item.status ||
                        (item.progress >= 100 ? 'Completed' : 'On-Going')
                    )}
                    className='max-w-full text-[10px]'
                  >
                    <span className='truncate max-w-[80px] sm:max-w-[120px] inline-block align-bottom'>
                      {item.status ||
                        (item.progress >= 100 ? 'Completed' : 'On-Going')}
                    </span>
                  </Badge>
                </td>
              </tr>
            ))}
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
