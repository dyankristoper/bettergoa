import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Hero from '@/components/home/Hero';
import ElectedOfficialsSidebar from '@/pages/government/elected-officials/components/ElectedOfficialsSidebar';
import CommitteesPage from '@/pages/government/elected-officials/municipal-committees';
import SitemapPage from '@/pages/sitemap';
import TransparencyIndex from '@/pages/transparency';
import TransparencySidebar from '@/pages/transparency/components/TransparencySidebar';

const data = vi.hoisted(() => ({ financial: false, committees: false }));

vi.mock('@/lib/dataAvailability', () => ({
  showFinancialReports: () => data.financial,
  showStandingCommittees: () => data.committees,
}));
vi.mock('@/components/layout/SEO', () => ({ SEO: () => null }));

const FINANCIAL = '/transparency/financial';
const COMMITTEES = '/government/elected-officials/committees';

// Some cards override the link role, so read the anchors themselves.
function hrefs(ui: React.ReactElement, url = '/') {
  cleanup();
  const { container } = render(
    <MemoryRouter initialEntries={[url]}>{ui}</MemoryRouter>
  );
  return [...container.querySelectorAll('a')].map(a => a.getAttribute('href'));
}

async function navigationHrefs() {
  vi.resetModules();
  const { mainNavigation } = await import('@/data/navigation');
  return mainNavigation.flatMap(item => item.children?.map(c => c.href) ?? []);
}

beforeEach(() => {
  data.financial = false;
  data.committees = false;
});

describe.each([false, true])('financial data present: %s', present => {
  beforeEach(() => {
    data.financial = present;
  });

  it('links Financial Reports from each surface only with data', async () => {
    const surfaces = {
      transparency: hrefs(<TransparencyIndex />),
      sidebar: hrefs(<TransparencySidebar />, '/transparency'),
      sitemap: hrefs(<SitemapPage />),
      navigation: await navigationHrefs(),
    };
    for (const [name, links] of Object.entries(surfaces)) {
      // The sidebar's links are relative to the route, so match the last segment.
      expect(
        links.some(href => href?.endsWith('/financial')),
        name
      ).toBe(present);
    }
  });

  it('keeps three Quick Access cards, Procurement filling the gap', () => {
    hrefs(<Hero />);
    const section = screen.getByRole('region', { name: 'hero.quickAccess' });
    const links = [...section.querySelectorAll('a')].map(a =>
      a.getAttribute('href')
    );
    expect(links).toHaveLength(3);
    expect(links[0]).toBe(present ? FINANCIAL : '/transparency/procurement');
  });
});

describe.each([false, true])('standing committees present: %s', present => {
  beforeEach(() => {
    data.committees = present;
  });

  it('links Standing Committees only with data', () => {
    expect(hrefs(<ElectedOfficialsSidebar />).includes(COMMITTEES)).toBe(
      present
    );
    expect(hrefs(<SitemapPage />).includes(COMMITTEES)).toBe(present);
  });
});

describe('Standing Committees page without data', () => {
  it('says the list is not published yet', () => {
    hrefs(<CommitteesPage />, COMMITTEES);
    expect(screen.getByText('Not published yet')).toBeInTheDocument();
    expect(screen.queryByText(/matching/)).not.toBeInTheDocument();
  });
});
