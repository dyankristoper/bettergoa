import { FC, useCallback, useEffect, useRef, useState } from 'react';

import { Link, useLocation } from 'react-router-dom';

import { MenuIcon, SearchIcon, XIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useHeaderHeightVar } from '@/hooks/useHeaderHeightVar';
import { config } from '@/lib/lguConfig';
import { NavigationItem } from '@/types';

import { mainNavigation } from '../../data/navigation';
import { HeaderStrip } from './navbar/HeaderStrip';
import { MOBILE_MENU_ID, MobileMenu } from './navbar/MobileMenu';
import { NavDisclosure } from './navbar/NavDisclosure';

const iconButtonClass =
  'flex h-11 w-11 items-center justify-center rounded-lg text-kapwa-text-strong transition-colors hover:text-kapwa-text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kapwa-border-brand';

function useIsActiveRoute() {
  const { pathname } = useLocation();
  return useCallback(
    (href: string) => {
      const path = pathname.replace(/\/$/, '');
      const target = href.replace(/\/$/, '');
      return (
        path === target || (target !== '' && path.startsWith(target + '/'))
      );
    },
    [pathname]
  );
}

const Brand: FC<{ onClick: () => void }> = ({ onClick }) => (
  <Link
    to='/'
    onClick={onClick}
    className='group flex max-w-[60%] min-w-0 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kapwa-border-brand md:max-w-md'
  >
    <img
      src={config.portal.navbarLogoPath}
      alt=''
      width={48}
      height={48}
      className='mr-3 h-10 w-10 shrink-0 transition-transform group-hover:scale-105 md:h-12 md:w-12'
    />
    <span className='flex min-w-0 flex-col justify-center'>
      <img
        src={config.portal.wordmarkPath}
        alt={config.portal.name}
        height={24}
        className='h-6 w-auto self-start md:h-7'
      />
      <span className='mt-0.5 line-clamp-2 text-kapwa-text-support kapwa-body-xs-default md:line-clamp-1'>
        {config.portal.navbarTagline} {config.lgu.fullName}
      </span>
    </span>
  </Link>
);

export const Navbar: FC = () => {
  const { t } = useTranslation('common');
  const location = useLocation();
  const isActiveRoute = useIsActiveRoute();
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  useHeaderHeightVar(headerRef);

  const closeAll = useCallback(() => {
    setIsMobileOpen(false);
    setOpenDropdown(null);
  }, []);

  useEffect(() => {
    closeAll();
  }, [location.pathname, location.search, closeAll]);

  const handleDropdownChange = useCallback((key: string, open: boolean) => {
    setOpenDropdown(current => {
      if (open) return key;
      return current === key ? null : current;
    });
  }, []);

  const getLabel = useCallback(
    (item: NavigationItem) => t(`navbar.${item.label.toLowerCase()}`),
    [t]
  );

  return (
    <header
      ref={headerRef}
      className='sticky top-0 z-50 border-b border-kapwa-border-weak bg-kapwa-bg-surface shadow-xs'
    >
      <HeaderStrip />

      <nav aria-label='Main' className='container mx-auto px-4'>
        <div className='flex h-18 items-center justify-between md:h-16 lg:h-18'>
          <Brand onClick={closeAll} />

          <div className='hidden items-center gap-1 lg:flex xl:gap-3'>
            {mainNavigation.map(item =>
              item.children?.length ? (
                <NavDisclosure
                  key={item.href}
                  item={item}
                  label={getLabel(item)}
                  active={isActiveRoute(item.href)}
                  isOpen={openDropdown === item.label}
                  onOpenChange={handleDropdownChange}
                />
              ) : (
                <Link
                  key={item.href}
                  to={item.href}
                  className='px-3 kapwa-body-md-strong text-kapwa-text-strong hover:text-kapwa-text-brand'
                >
                  {getLabel(item)}
                </Link>
              )
            )}
            <Link
              to='/search'
              aria-label='Search'
              className={`ml-2 ${iconButtonClass}`}
            >
              <SearchIcon aria-hidden='true' className='h-5 w-5' />
            </Link>
          </div>

          <div className='flex items-center gap-1 lg:hidden'>
            <Link to='/search' aria-label='Search' className={iconButtonClass}>
              <SearchIcon aria-hidden='true' className='h-6 w-6' />
            </Link>
            <button
              ref={toggleRef}
              type='button'
              onClick={() => setIsMobileOpen(open => !open)}
              aria-expanded={isMobileOpen}
              aria-controls={MOBILE_MENU_ID}
              aria-label={isMobileOpen ? 'Close menu' : 'Open menu'}
              className={`bg-kapwa-bg-surface-raised ${iconButtonClass}`}
            >
              {isMobileOpen ? (
                <XIcon aria-hidden='true' className='h-6 w-6' />
              ) : (
                <MenuIcon aria-hidden='true' className='h-6 w-6' />
              )}
            </button>
          </div>
        </div>
      </nav>

      <MobileMenu
        isOpen={isMobileOpen}
        items={mainNavigation}
        getLabel={getLabel}
        isActiveRoute={isActiveRoute}
        onClose={closeAll}
        toggleRef={toggleRef}
      />
    </header>
  );
};
