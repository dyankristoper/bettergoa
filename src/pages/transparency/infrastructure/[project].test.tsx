import { act, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { REQUEST_TIMEOUT_MS } from '@/lib/meilisearch';

import InfrastructureDetail from './[project]';

let signal: AbortSignal;

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/A1']}>
      <Routes>
        <Route path='/:contractId' element={<InfrastructureDetail />} />
      </Routes>
    </MemoryRouter>
  );

describe('InfrastructureDetail request', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    // A server that never answers.
    vi.stubGlobal('fetch', (_url: string, init: RequestInit) => {
      signal = init.signal as AbortSignal;
      return new Promise((_resolve, reject) => {
        signal.addEventListener('abort', () => reject(signal.reason));
      });
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('shows the error state when the time limit passes', async () => {
    renderPage();
    await act(() => vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS - 1));
    expect(screen.queryByText('Project Unavailable')).toBeNull();

    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(screen.queryByText('Project Unavailable')).not.toBeNull();
  });

  it('aborts the request on unmount', () => {
    const { unmount } = renderPage();
    expect(signal.aborted).toBe(false);
    unmount();

    expect(signal.aborted).toBe(true);
  });
});
