import { FC, RefObject, useEffect, useState } from 'react';

import { Link } from 'react-router-dom';

import { ChevronDownIcon } from 'lucide-react';

import { config } from '@/lib/lguConfig';
import { cn } from '@/lib/utils';
import { NavigationItem } from '@/types';

export const MOBILE_MENU_ID = 'mobile-menu';

interface MobileMenuProps {
  isOpen: boolean;
  items: NavigationItem[];
  getLabel: (item: NavigationItem) => string;
  isActiveRoute: (href: string) => boolean;
  onClose: () => void;
  toggleRef: RefObject<HTMLButtonElement | null>;
}

const secondaryLinks = [
  { label: 'Join Us', href: '/join-us' },
  { label: `About ${config.portal.name}`, href: '/about' },
  { label: 'Contact Us', href: '/contact' },
];

const focusRing =
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-kapwa-border-brand';

function submenuId(item: NavigationItem) {
  return `${MOBILE_MENU_ID}-${item.label.toLowerCase().replace(/\s+/g, '-')}`;
}

function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [locked]);
}

/** Keep the page behind the open overlay out of the tab order and a11y tree. */
function useInertPage(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const targets = document.querySelectorAll<HTMLElement>(
      '#main-content, footer'
    );
    targets.forEach(el => el.setAttribute('inert', ''));
    return () => targets.forEach(el => el.removeAttribute('inert'));
  }, [active]);
}

/** The overlay is lg:hidden, so close it (and release the lock) on resize. */
function useCloseOnDesktop(active: boolean, onClose: () => void) {
  useEffect(() => {
    if (!active) return;
    const query = window.matchMedia('(min-width: 1024px)');
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) onClose();
    };
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, [active, onClose]);
}

function useEscapeToClose(
  active: boolean,
  onClose: () => void,
  returnFocusTo: RefObject<HTMLElement | null>
) {
  useEffect(() => {
    if (!active) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      onClose();
      returnFocusTo.current?.focus();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [active, onClose, returnFocusTo]);
}

interface MobileNavGroupProps {
  item: NavigationItem;
  label: string;
  active: boolean;
  expanded: boolean;
  onToggle: () => void;
  onNavigate: () => void;
}

const MobileNavGroup: FC<MobileNavGroupProps> = ({
  item,
  label,
  active,
  expanded,
  onToggle,
  onNavigate,
}) => {
  const hasChildren = Boolean(item.children?.length);
  const id = submenuId(item);

  return (
    <li className='border-b border-kapwa-border-weak last:border-0'>
      <div className='flex items-center'>
        <Link
          to={item.href}
          onClick={onNavigate}
          aria-current={active ? 'page' : undefined}
          className={cn(
            'flex min-h-12 flex-1 items-center px-4 kapwa-body-lg-strong',
            active ? 'text-kapwa-text-brand' : 'text-kapwa-text-strong',
            focusRing
          )}
        >
          {label}
        </Link>
        {hasChildren && (
          <button
            type='button'
            onClick={onToggle}
            aria-expanded={expanded}
            aria-controls={id}
            aria-label={`${label} submenu`}
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-md text-kapwa-text-support',
              focusRing
            )}
          >
            <ChevronDownIcon
              aria-hidden='true'
              className={cn(
                'h-5 w-5 transition-transform',
                expanded && 'rotate-180'
              )}
            />
          </button>
        )}
      </div>

      {hasChildren && (
        <ul
          id={id}
          hidden={!expanded}
          className='mx-2 mb-2 overflow-hidden rounded-lg bg-kapwa-bg-surface-raised'
        >
          {item.children?.map(child => (
            <li key={child.href}>
              <Link
                to={child.href}
                onClick={onNavigate}
                className={cn(
                  'flex min-h-12 items-center border-b border-kapwa-bg-surface px-4 kapwa-body-md-default text-kapwa-text-strong last:border-0',
                  focusRing
                )}
              >
                {child.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
};

export const MobileMenu: FC<MobileMenuProps> = ({
  isOpen,
  items,
  getLabel,
  isActiveRoute,
  onClose,
  toggleRef,
}) => {
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);

  useBodyScrollLock(isOpen);
  useInertPage(isOpen);
  useCloseOnDesktop(isOpen, onClose);
  useEscapeToClose(isOpen, onClose, toggleRef);

  useEffect(() => {
    if (!isOpen) setExpandedGroup(null);
  }, [isOpen]);

  return (
    <div
      id={MOBILE_MENU_ID}
      hidden={!isOpen}
      className='fixed inset-x-0 top-(--site-header-height) bottom-0 z-40 overflow-y-auto overscroll-contain bg-kapwa-bg-surface lg:hidden'
    >
      <nav aria-label='Mobile' className='flex flex-col p-4 pb-20'>
        <ul>
          {items.map(item => (
            <MobileNavGroup
              key={item.href}
              item={item}
              label={getLabel(item)}
              active={isActiveRoute(item.href)}
              expanded={expandedGroup === item.label}
              onToggle={() =>
                setExpandedGroup(current =>
                  current === item.label ? null : item.label
                )
              }
              onNavigate={onClose}
            />
          ))}
        </ul>

        <ul className='mt-4 border-t border-kapwa-border-weak pt-4'>
          {secondaryLinks.map(link => (
            <li key={link.href}>
              <Link
                to={link.href}
                onClick={onClose}
                className={cn(
                  'flex min-h-12 items-center px-4 kapwa-body-md-default text-kapwa-text-support hover:text-kapwa-text-brand',
                  focusRing
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};
