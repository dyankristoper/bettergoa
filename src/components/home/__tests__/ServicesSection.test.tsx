import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import ServicesSection from '../ServicesSection';

vi.mock('@/lib/services', () => ({
  getServicesCountByCategory: () => ({
    'health-wellness': 2,
    'education-scholarship': 1,
  }),
}));

describe('ServicesSection', () => {
  it('says which categories have no services, from the services data', () => {
    render(
      <MemoryRouter>
        <ServicesSection />
      </MemoryRouter>
    );
    const cards = screen
      .getAllByRole('link')
      .filter(a => a.getAttribute('href') !== '/services?category=all');
    expect(cards).toHaveLength(8);

    for (const card of cards) {
      expect(card.getAttribute('href')).toMatch(/^\/services\?category=/);
      const hasServices = [
        '/services?category=health-wellness',
        '/services?category=education-scholarship',
      ].includes(card.getAttribute('href') ?? '');
      expect(card).toHaveTextContent(
        hasServices ? 'services.viewAllCategory' : 'services.notYetListed'
      );
    }
  });
});
