import { act, fireEvent, render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import InfrastructurePage from '.';

const search = vi.hoisted(() => vi.fn());

vi.mock('@/lib/meilisearch', () => ({
  INDICES: { DPWH: 'dpwh' },
  client: { index: () => ({ search }) },
}));

const found = {
  hits: [
    {
      contractId: 'A1',
      description: 'Construction of road, Goa, Camarines Sur',
      category: 'Roads',
      status: 'Completed',
      budget: 2_000_000,
      progress: 100,
      infraYear: 2025,
      location: {},
    },
  ],
};

const labels = [
  'Total Allocation',
  'Avg Progress',
  'Project Count',
  'Fiscal Year',
];
const totals = () =>
  labels.map(
    label =>
      screen.getByText(label).nextElementSibling?.firstElementChild?.textContent
  );

const wait = () => act(() => vi.advanceTimersByTimeAsync(400));

const searchFor = async (query: string) => {
  fireEvent.change(screen.getByPlaceholderText('Search projects...'), {
    target: { value: query },
  });
  await wait();
};

const renderPage = () =>
  render(
    <HelmetProvider>
      <MemoryRouter>
        <InfrastructurePage />
      </MemoryRouter>
    </HelmetProvider>
  );

const unavailable = ['N/A', 'N/A', 'N/A', 'N/A'];
// The year is a number, which StatCard may group as 2,025.
const loaded = [
  '\u20b12.00 M',
  '100.0%',
  '1',
  expect.stringMatching(/^2,?025$/),
];

describe('InfrastructurePage totals', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    search.mockReset();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('shows placeholders, not zeros, while loading', () => {
    search.mockReturnValue(new Promise(() => {}));
    renderPage();

    for (const label of labels) {
      expect(screen.queryByLabelText(`Loading ${label}`)).not.toBeNull();
    }
  });

  it('shows N/A when the first request fails', async () => {
    search.mockRejectedValue(new Error('timeout'));
    renderPage();
    await wait();

    expect(totals()).toEqual(unavailable);
  });

  it('drops earlier figures on failure and recovers after', async () => {
    search
      .mockResolvedValueOnce(found)
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(found);
    renderPage();
    await wait();
    expect(totals()).toEqual(loaded);

    await searchFor('bridge');
    expect(totals()).toEqual(unavailable);

    await searchFor('road');
    expect(totals()).toEqual(loaded);
  });

  it('shows real zeros for a search with no results', async () => {
    search.mockResolvedValue({ hits: [] });
    renderPage();
    await wait();

    expect(totals()).toEqual(['\u20b10.00', '0.0%', '0', 'N/A']);
  });
});
