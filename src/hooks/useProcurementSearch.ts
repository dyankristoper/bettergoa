import { useEffect, useState } from 'react';

import { INDICES, PhilgepsDoc, client } from '@/lib/meilisearch';

/** The most matches the search server returns for one query. */
export const RESULT_LIMIT = 1000;

interface SearchResult {
  query: string;
  records: PhilgepsDoc[];
  error: boolean;
}

const NO_RECORDS: PhilgepsDoc[] = [];

/**
 * Every contract of an organization that matches the query: newest first with
 * no query, otherwise by relevance and then date.
 * While loading, or after a failure, there are no records.
 */
export function useProcurementSearch(
  query: string,
  organizationFilter: string
) {
  const [result, setResult] = useState<SearchResult | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        const { hits } = await client.index(INDICES.PHILGEPS).search(query, {
          filter: organizationFilter,
          sort: ['award_date:desc'],
          // Every word must match, or unrelated contracts join the totals.
          matchingStrategy: 'all',
          limit: RESULT_LIMIT,
        });
        if (!cancelled) {
          const records = hits as unknown as PhilgepsDoc[];
          setResult({ query, records, error: false });
        }
      } catch (err) {
        console.error('Search error:', err);
        if (!cancelled) {
          setResult({ query, records: NO_RECORDS, error: true });
        }
      }
    };

    const timer = setTimeout(fetchData, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      // A failed query is tried again, so its error must not show meanwhile.
      setResult(previous => (previous?.error ? null : previous));
    };
  }, [query, organizationFilter]);

  // A result for another query is out of date, so it is never returned.
  const current = result?.query === query ? result : null;

  return {
    records: current?.records ?? NO_RECORDS,
    loading: current === null,
    error: current?.error ?? false,
  };
}
