import { ReactNode, useEffect, useState } from 'react';

import { useLocation } from 'react-router-dom';

import { Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';

import { cn } from '@/lib/utils';

import { ModuleHeader } from './PageLayouts';

export interface SidebarLayoutProps {
  children: ReactNode;
  sidebar: ReactNode;
  // Option A: Standard Config
  header?: {
    title: string;
    subtitle?: string;
    actions?: ReactNode;
  };
  // Option B: Custom Component (Overrides Option A)
  headerNode?: ReactNode;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  contentVariant?: 'card' | 'plain';
  /** Set when rendered inside a parent that already provides the page container */
  nested?: boolean;
  className?: string;
}

export function SidebarLayout({
  children,
  sidebar,
  header,
  headerNode, // New prop
  collapsible = false,
  defaultCollapsed = false,
  contentVariant = 'card',
  nested = false,
  className = '',
}: SidebarLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const location = useLocation();

  useEffect(() => {
    setIsCollapsed(defaultCollapsed);
  }, [defaultCollapsed, location.pathname]);

  // Scroll reset
  useEffect(() => {
    if (location.state?.scrollToContent) {
      setTimeout(() => {
        const contentElement = document.getElementById('layout-content');
        if (contentElement) {
          const yScrollOffset = -140;
          const y = contentElement.offsetTop + yScrollOffset;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }, 100);
    }
  }, [location]);

  return (
    <div className={`bg-kapwa-bg-surface min-h-screen ${className}`}>
      <div className={cn('py-6 md:py-8', !nested && 'container mx-auto px-4')}>
        {/* HEADER LOGIC: Custom Node OR Default ModuleHeader */}
        {headerNode ? (
          <div className='mb-8'>{headerNode}</div>
        ) : header ? (
          <div className='mb-6 md:mb-8'>
            <ModuleHeader title={header.title} description={header.subtitle}>
              {header.actions}
            </ModuleHeader>
          </div>
        ) : null}

        {/* Mobile Sidebar Toggle */}
        <div className='mb-4 lg:hidden'>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            className='border-kapwa-border-weak bg-kapwa-bg-surface text-kapwa-text-support active:bg-kapwa-bg-surface-raised flex w-full items-center justify-between rounded-xl border px-4 py-3 font-bold shadow-sm'
          >
            <span className='text-sm tracking-widest uppercase'>Menu</span>
            {mobileMenuOpen ? (
              <X className='h-5 w-5' />
            ) : (
              <Menu className='h-5 w-5' />
            )}
          </button>
        </div>

        <div className='relative flex flex-col lg:flex-row'>
          {/* Desktop Expand Button */}
          <div
            className={cn(
              'absolute top-[6rem] left-0 z-10 hidden transition-all duration-500 ease-in-out lg:block',
              collapsible && isCollapsed
                ? 'translate-x-0 opacity-100'
                : 'pointer-events-none -translate-x-4 opacity-0'
            )}
          >
            <button
              onClick={() => setIsCollapsed(false)}
              className='hover:text-kapwa-text-brand hover:border-kapwa-border-brand border-kapwa-border-weak bg-kapwa-bg-surface text-kapwa-text-support rounded-lg border p-2 shadow-sm transition-colors'
              title='Expand Menu'
            >
              <PanelLeftOpen className='h-5 w-5' />
            </button>
          </div>

          {/* Sidebar */}
          <aside
            className={cn(
              'shrink-0',
              mobileMenuOpen ? 'block' : 'hidden',
              'lg:sticky lg:top-[6rem] lg:block lg:self-start',
              'transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]',
              'overflow-hidden',
              collapsible && isCollapsed
                ? 'lg:mr-12 lg:w-0 lg:opacity-0'
                : 'mb-4 lg:mr-8 lg:mb-0 lg:w-72 lg:opacity-100'
            )}
          >
            <div className='w-full lg:w-72'>
              {collapsible && (
                <div className='mb-2 hidden justify-end lg:flex'>
                  <button
                    onClick={() => setIsCollapsed(true)}
                    className='hover:text-kapwa-text-brand text-kapwa-text-support flex items-center gap-1 text-xs font-semibold transition-colors'
                  >
                    Hide Menu <PanelLeftClose className='h-3.5 w-3.5' />
                  </button>
                </div>
              )}
              {sidebar}
            </div>
          </aside>

          {/* Main Content */}
          <div className='min-w-0 flex-1 transition-all duration-500 ease-in-out'>
            <div
              id='layout-content'
              className={cn(
                'min-h-[50vh]',
                contentVariant === 'card' &&
                  'border-kapwa-border-weak bg-kapwa-bg-surface rounded-2xl border p-4 shadow-sm md:p-8'
              )}
            >
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
