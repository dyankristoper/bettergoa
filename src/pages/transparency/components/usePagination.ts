import { useCallback, useState } from 'react';

/** Page state for one list, in the shape PaginationControls expects. */
export function usePagination<T>(all: T[]) {
  const [resultsPerPage, setResultsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const onResultsPerPageChange = useCallback((limit: number) => {
    setResultsPerPage(limit);
    setCurrentPage(1);
  }, []);

  const start = (currentPage - 1) * resultsPerPage;

  return {
    items: all.slice(start, start + resultsPerPage),
    currentPage,
    totalPages: Math.ceil(all.length / resultsPerPage),
    resultsPerPage,
    onPageChange: setCurrentPage,
    onResultsPerPageChange,
  };
}
