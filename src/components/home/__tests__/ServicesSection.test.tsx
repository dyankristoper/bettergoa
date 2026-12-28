import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import ServicesSection from '../ServicesSection';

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
      const hasServices =
        card.getAttribute('href') ===
        '/services?category=education-scholarship';
      expect(card).toHaveTextContent(
        hasServices ? 'services.viewAllCategory' : 'services.notYetListed'
      );
    }
  });
});
