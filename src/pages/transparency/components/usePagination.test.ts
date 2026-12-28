import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { usePagination } from './usePagination';

const records = Array.from({ length: 135 }, (_, index) => index);

describe('usePagination', () => {
  it.each([
    [10, 14, 5],
    [20, 7, 15],
    [50, 3, 35],
    [100, 2, 35],
  ])('reaches all 135 records at %i per page', (size, pageCount, lastSize) => {
    const { result } = renderHook(() => usePagination(records));
    act(() => result.current.onResultsPerPageChange(size));

    expect(result.current.totalPages).toBe(pageCount);
    const seen = [...result.current.items];
    for (let page = 2; page <= pageCount; page++) {
      act(() => result.current.onPageChange(page));
      seen.push(...result.current.items);
    }
    expect(result.current.items).toHaveLength(lastSize);
    expect(seen).toEqual(records);
  });

  it('returns to page 1 on a new page size', () => {
    const { result } = renderHook(() => usePagination(records));
    act(() => result.current.onPageChange(5));
    act(() => result.current.onResultsPerPageChange(20));

    expect(result.current.currentPage).toBe(1);
  });
});
