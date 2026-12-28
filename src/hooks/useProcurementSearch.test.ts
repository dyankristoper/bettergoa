import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useProcurementSearch } from './useProcurementSearch';

const search = vi.hoisted(() => vi.fn());

vi.mock('@/lib/meilisearch', () => ({
  INDICES: { PHILGEPS: 'philgeps' },
  client: { index: () => ({ search }) },
}));

const wait = () => act(() => vi.advanceTimersByTimeAsync(400));

describe('useProcurementSearch', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    search.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('ignores the answer to an older query', async () => {
    let answerOld: (value: unknown) => void = () => {};
    search
      .mockReturnValueOnce(new Promise(resolve => (answerOld = resolve)))
      .mockResolvedValueOnce({ hits: [{ id: 'new' }] });
    const { result, rerender } = renderHook(
      query => useProcurementSearch(query, 'filter'),
      { initialProps: 'ro' }
    );
    await wait();
    rerender('road');
    await wait();
    await act(async () => answerOld({ hits: [{ id: 'old' }] }));

    expect(result.current.records).toEqual([{ id: 'new' }]);
  });

  it('drops the previous records as soon as the query changes', async () => {
    search.mockResolvedValue({ hits: [{ id: 'first' }] });
    const { result, rerender } = renderHook(
      query => useProcurementSearch(query, 'filter'),
      { initialProps: '' }
    );
    await wait();
    rerender('road');

    expect(result.current.records).toEqual([]);
    expect(result.current.loading).toBe(true);
  });

  it('reports a failed request with no records', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    search.mockRejectedValue(new Error('offline'));
    const { result } = renderHook(() => useProcurementSearch('', 'filter'));
    await wait();

    expect(result.current).toEqual({
      records: [],
      loading: false,
      error: true,
    });
  });
});
