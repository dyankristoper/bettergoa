import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v6';
import {
  Link,
  MemoryRouter,
  Route,
  Routes,
  useNavigate,
  useOutletContext,
} from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import ServicesLayout, { type ServicesOutletContext } from '../layout';

vi.mock('@/lib/scrollUtils', () => ({ scrollToTop: vi.fn() }));

function SelectedCategory() {
  const { selectedCategorySlug } = useOutletContext<ServicesOutletContext>();
  return <p data-testid='selected'>{selectedCategorySlug}</p>;
}

function HistoryButtons() {
  const navigate = useNavigate();
  return (
    <>
      {/* Same target as the footer's "All Services" link */}
      <Link to='/services'>Footer link</Link>
      <button type='button' onClick={() => navigate(-1)}>
        Back
      </button>
      <button type='button' onClick={() => navigate(1)}>
        Forward
      </button>
    </>
  );
}

const renderAt = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <NuqsAdapter>
        <HistoryButtons />
        <Routes>
          <Route path='/services' element={<ServicesLayout />}>
            <Route index element={<SelectedCategory />} />
            <Route path=':service' element={<SelectedCategory />} />
          </Route>
        </Routes>
      </NuqsAdapter>
    </MemoryRouter>
  );

const expectSelected = (slug: string, sidebarLabel: string) => {
  expect(screen.getByTestId('selected')).toHaveTextContent(slug);
  expect(screen.getByRole('button', { name: sidebarLabel })).toHaveClass(
    'font-semibold'
  );
};

const click = (name: string, role: 'button' | 'link' = 'button') =>
  fireEvent.click(screen.getByRole(role, { name }));

describe('ServicesLayout category filter', () => {
  it('resets to all services when a link drops the category', () => {
    renderAt('/services?category=health-wellness');
    expectSelected('health-wellness', 'Health & Wellness');

    click('Footer link', 'link');
    expectSelected('all', 'All Services');
  });

  it('follows Back and Forward', () => {
    renderAt('/services');
    click('Health & Wellness');
    expectSelected('health-wellness', 'Health & Wellness');

    click('Back');
    expectSelected('all', 'All Services');

    click('Forward');
    expectSelected('health-wellness', 'Health & Wellness');
  });

  it('goes to the list when a category is chosen on a service page', () => {
    renderAt('/services/some-service');
    click('Health & Wellness');
    // The page header search box only renders on the list
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expectSelected('health-wellness', 'Health & Wellness');
  });

  it.each(['all', '', 'nonsense'])(
    'shows all services for ?category=%s',
    category => {
      renderAt(`/services?category=${category}`);
      expectSelected('all', 'All Services');
    }
  );

  it('resolves a legacy category slug', () => {
    renderAt('/services?category=environment-waste');
    expectSelected(
      'environment-natural-resources',
      'Environment & Natural Resources'
    );
  });
});
