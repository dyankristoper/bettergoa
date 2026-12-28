import { useCallback, useState } from 'react';

/** Page state for one list, in the shape PaginationControls expects. */
export function usePagination<T>(all: T[]) {
  const [resultsPerPage, setResultsPerPage] = useState(10);
  const [requestedPage, setCurrentPage] = useState(1);

  const onResultsPerPageChange = useCallback((limit: number) => {
    setResultsPerPage(limit);
    setCurrentPage(1);
  }, []);

  const totalPages = Math.ceil(all.length / resultsPerPage);
  // The list can shrink under the chosen page while a new search is loading.
  const currentPage = Math.max(1, Math.min(requestedPage, totalPages));
  const start = (currentPage - 1) * resultsPerPage;

  return {
    items: all.slice(start, start + resultsPerPage),
    currentPage,
    totalPages,
    resultsPerPage,
    onPageChange: setCurrentPage,
    onResultsPerPageChange,
  };
}
