import { useEffect, useState } from 'react';

import { INDICES, PhilgepsDoc, client } from '@/lib/meilisearch';
import { formatAwardDateRange } from '@/lib/procurement';

/** Months covered by all of an organization's award records, or null. */
export function useAwardDateRange(organizationFilter: string): string | null {
  const [range, setRange] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const edge = async (order: 'asc' | 'desc') => {
      const { hits } = await client.index(INDICES.PHILGEPS).search('', {
        filter: organizationFilter,
        sort: [`award_date:${order}`],
        attributesToRetrieve: ['award_date'],
        limit: 1,
      });
      return (hits[0] as PhilgepsDoc | undefined)?.award_date;
    };

    Promise.all([edge('asc'), edge('desc')])
      .then(([oldest, newest]) => {
        if (active) setRange(formatAwardDateRange(oldest, newest));
      })
      .catch(err => console.error('Award date range error:', err));

    return () => {
      active = false;
    };
  }, [organizationFilter]);

  return range;
}
