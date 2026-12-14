import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { HeaderStrip } from '../navbar/HeaderStrip';

const renderStrip = () =>
  render(
    <BrowserRouter>
      <HeaderStrip />
    </BrowserRouter>
  );

describe('HeaderStrip', () => {
  it('renders an Emergency 911 link that opens the dialer', () => {
    renderStrip();
    const link = screen.getByRole('link', { name: /emergency: call 911/i });
    expect(link).toHaveAttribute('href', 'tel:911');
    expect(link).toHaveTextContent('Emergency 911');
  });

  it('is not hidden at any breakpoint', () => {
    renderStrip();
    const link = screen.getByRole('link', { name: /emergency: call 911/i });
    expect(link.className).not.toMatch(
      /(^|\s)(hidden|md:hidden|sm:hidden)(\s|$)/
    );
  });

  it('no longer links to hotlines.bettergov.ph', () => {
    renderStrip();
    expect(screen.queryByText('Hotlines')).not.toBeInTheDocument();
    const hrefs = screen.getAllByRole('link').map(a => a.getAttribute('href'));
    expect(hrefs.some(h => h?.includes('hotlines.bettergov.ph'))).toBe(false);
  });
});
