import { render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { RESULT_LIMIT } from '@/hooks/useProcurementSearch';

import ProcurementPage from '.';

const search = vi.hoisted(() => vi.fn());

vi.mock('@/lib/meilisearch', () => ({
  INDICES: { PHILGEPS: 'philgeps' },
  client: { index: () => ({ search }) },
}));

const renderWith = (count: number) => {
  search.mockResolvedValue({
    hits: Array.from({ length: count }, (_, index) => ({
      id: String(index),
      notice_title: `Contract ${index}`,
      contract_amount: 1,
      award_date: '2022-03-23 00:00:00',
    })),
  });
  render(
    <HelmetProvider>
      <MemoryRouter>
        <ProcurementPage />
      </MemoryRouter>
    </HelmetProvider>
  );
  return screen.findByText('Contract 0');
};

const limitNote = /matches can be loaded/;

describe('ProcurementPage result limit note', () => {
  beforeEach(() => {
    search.mockReset();
  });

  it('shows when the results reach the server limit', async () => {
    await renderWith(RESULT_LIMIT);

    expect(screen.queryByText(limitNote)).not.toBeNull();
  });

  it('is absent below the limit', async () => {
    await renderWith(RESULT_LIMIT - 1);

    expect(screen.queryByText(limitNote)).toBeNull();
  });
});
