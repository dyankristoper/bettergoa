import {
  FC,
  FocusEvent,
  KeyboardEvent,
  PointerEvent,
  useEffect,
  useId,
  useRef,
} from 'react';

import { Link } from 'react-router-dom';

import { ChevronDownIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import { NavigationItem } from '@/types';

const HOVER_CLOSE_DELAY_MS = 150;

interface NavDisclosureProps {
  item: NavigationItem;
  label: string;
  active: boolean;
  isOpen: boolean;
  onOpenChange: (key: string, open: boolean) => void;
}

function getPanelLinks(panel: HTMLElement | null): HTMLAnchorElement[] {
  return panel ? Array.from(panel.querySelectorAll('a')) : [];
}

function moveFocus(panel: HTMLElement | null, step: 1 | -1) {
  const links = getPanelLinks(panel);
  if (links.length === 0) return;
  const current = links.indexOf(document.activeElement as HTMLAnchorElement);
  const next = (current + step + links.length) % links.length;
  links[next].focus();
}

export const NavDisclosure: FC<NavDisclosureProps> = ({
  item,
  label,
  active,
  isOpen,
  onOpenChange,
}) => {
  const panelId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef(false);
  const closeTimerRef = useRef<number | undefined>(undefined);

  const setOpen = (open: boolean) => onOpenChange(item.label, open);

  const cancelScheduledClose = () => window.clearTimeout(closeTimerRef.current);

  const close = () => {
    cancelScheduledClose();
    pinnedRef.current = false;
    setOpen(false);
  };

  const closeAndReturnFocus = () => {
    close();
    buttonRef.current?.focus();
  };

  useEffect(() => cancelScheduledClose, []);

  useEffect(() => {
    if (!isOpen) {
      pinnedRef.current = false;
      return;
    }
    const handlePointerDown = (event: globalThis.PointerEvent) => {
      if (wrapperRef.current?.contains(event.target as Node)) return;
      pinnedRef.current = false;
      onOpenChange(item.label, false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isOpen, item.label, onOpenChange]);

  const handlePointerEnter = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    cancelScheduledClose();
    setOpen(true);
  };

  const handlePointerLeave = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || pinnedRef.current) return;
    closeTimerRef.current = window.setTimeout(
      () => setOpen(false),
      HOVER_CLOSE_DELAY_MS
    );
  };

  const handleToggleClick = () => {
    if (isOpen && !pinnedRef.current) {
      pinnedRef.current = true;
      return;
    }
    pinnedRef.current = !isOpen;
    setOpen(!isOpen);
  };

  const handleButtonKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    pinnedRef.current = true;
    setOpen(true);
    requestAnimationFrame(() => getPanelLinks(panelRef.current)[0]?.focus());
  };

  const handlePanelKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      moveFocus(panelRef.current, event.key === 'ArrowDown' ? 1 : -1);
    }
  };

  const handleWrapperKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && isOpen) {
      event.stopPropagation();
      closeAndReturnFocus();
    }
  };

  const handleBlur = (event: FocusEvent) => {
    // A null relatedTarget happens when a click lands on a non-focusable
    // target (Safari/Firefox on macOS); outside pointer-down handles that case.
    const next = event.relatedTarget as Node | null;
    if (next && !wrapperRef.current?.contains(next)) {
      close();
    }
  };

  return (
    <div
      ref={wrapperRef}
      className='relative flex h-full items-center'
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onKeyDown={handleWrapperKeyDown}
      onBlur={handleBlur}
    >
      <Link
        to={item.href}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'flex h-11 items-center border-b-2 pl-3 pr-1 kapwa-body-md-strong transition-colors focus-visible:outline-2 focus-visible:outline-kapwa-border-brand',
          active
            ? 'border-kapwa-border-brand text-kapwa-text-brand'
            : 'border-transparent text-kapwa-text-strong hover:text-kapwa-text-brand'
        )}
      >
        {label}
      </Link>
      <button
        ref={buttonRef}
        type='button'
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={`${label} submenu`}
        onClick={handleToggleClick}
        onKeyDown={handleButtonKeyDown}
        className='flex h-11 w-8 items-center justify-center rounded-md text-kapwa-text-support transition-colors hover:text-kapwa-text-brand focus-visible:outline-2 focus-visible:outline-kapwa-border-brand'
      >
        <ChevronDownIcon
          aria-hidden='true'
          className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')}
        />
      </button>

      <div
        ref={panelRef}
        id={panelId}
        hidden={!isOpen}
        onKeyDown={handlePanelKeyDown}
        className='absolute left-0 top-full z-50 w-72 rounded-b-lg border border-kapwa-border-weak bg-kapwa-bg-surface py-2 shadow-lg'
      >
        <ul>
          {item.children?.map(child => (
            <li key={child.href}>
              <Link
                to={child.href}
                onClick={close}
                className='block px-4 py-2.5 kapwa-body-sm-default text-kapwa-text-strong transition-colors hover:bg-kapwa-bg-surface-raised hover:text-kapwa-text-brand focus-visible:bg-kapwa-bg-surface-raised focus-visible:text-kapwa-text-brand focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-kapwa-border-brand'
              >
                {child.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
