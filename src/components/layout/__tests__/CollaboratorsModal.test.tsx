import { act, fireEvent, render, screen } from '@testing-library/react';
import i18n from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import enCommon from '../../../../public/locales/en/common.json';
import {
  COLLABORATORS_MODAL_DELAY_MS,
  COLLABORATORS_MODAL_STORAGE_KEY,
  CollaboratorsModal,
} from '../CollaboratorsModal';

const testI18n = i18n.createInstance();
void testI18n.use(initReactI18next).init({
  lng: 'en',
  defaultNS: 'common',
  resources: { en: { common: enCommon } },
  interpolation: { escapeValue: false },
});

function renderAt(path: string) {
  return render(
    <I18nextProvider i18n={testI18n}>
      <MemoryRouter initialEntries={[path]}>
        <CollaboratorsModal />
      </MemoryRouter>
    </I18nextProvider>
  );
}

function openModal(path = '/') {
  renderAt(path);
  act(() => {
    vi.advanceTimersByTime(COLLABORATORS_MODAL_DELAY_MS);
  });
}

const isPersisted = () =>
  window.localStorage.getItem(COLLABORATORS_MODAL_STORAGE_KEY) !== null;

describe('CollaboratorsModal', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders nothing before the delay elapses', () => {
    renderAt('/');
    act(() => {
      vi.advanceTimersByTime(COLLABORATORS_MODAL_DELAY_MS - 100);
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens after the delay on a first visit', () => {
    openModal();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Be part of something great')).toBeInTheDocument();
  });

  it('wires aria-labelledby to the title and describes the dialog', () => {
    openModal();
    const dialog = screen.getByRole('dialog');
    const title = screen.getByText('Be part of something great');
    expect(dialog).toHaveAttribute('aria-labelledby', title.id);
    expect(dialog).toHaveAttribute('aria-describedby');
  });

  it('does not open when already dismissed', () => {
    window.localStorage.setItem(COLLABORATORS_MODAL_STORAGE_KEY, '1');
    openModal();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it.each(['/join-us', '/about', '/admin', '/admin/documents'])(
    'does not open on excluded route %s',
    path => {
      openModal(path);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    }
  );

  it('closes and persists on Escape', () => {
    openModal();
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(isPersisted()).toBe(true);
  });

  it('closes and persists with the X button', () => {
    openModal();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(isPersisted()).toBe(true);
  });

  it('closes and persists with Maybe later', () => {
    openModal();
    fireEvent.click(screen.getByRole('button', { name: 'Maybe later' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(isPersisted()).toBe(true);
  });

  it('persists when the GitHub CTA is clicked and opens in a new tab safely', () => {
    openModal();
    const link = screen.getByRole('link', { name: 'Contribute on GitHub' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
    link.addEventListener('click', e => e.preventDefault());
    fireEvent.click(link);
    expect(isPersisted()).toBe(true);
  });

  it('persists when Read About is clicked', () => {
    openModal();
    const link = screen.getByRole('link', { name: 'Read About' });
    expect(link).toHaveAttribute('href', '/about');
    fireEvent.click(link);
    expect(isPersisted()).toBe(true);
  });

  it('does not throw when localStorage is unavailable', () => {
    vi.spyOn(window.localStorage, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    openModal();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
