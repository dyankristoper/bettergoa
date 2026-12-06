import { ComponentType, ReactNode } from 'react';

import { BreadcrumbTrail } from '@/components/navigation/Breadcrumb';
import { cn } from '@/lib/utils';
import type { BreadcrumbItem } from '@/types/components';

/**
 * 1. PageHero: Used in Layout files (centered, large)
 */

export function PageHero({
  title,
  description,
  children,
  breadcrumb,
  metadata,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
  breadcrumb?: BreadcrumbItem[];
  metadata?: ReactNode;
}) {
  return (
    <header className='animate-in fade-in flex flex-col justify-center py-8 text-center duration-700 md:py-12'>
      {breadcrumb && breadcrumb.length > 0 && (
        <BreadcrumbTrail
          items={breadcrumb}
          className='mb-4 flex justify-center'
        />
      )}
      <h1 className='text-kapwa-text-strong mb-4 kapwa-heading-xl font-bold tracking-tight'>
        {title}
      </h1>
      {description && (
        <p className='text-kapwa-text-support mx-auto max-w-2xl text-sm leading-relaxed md:text-base'>
          {description}
        </p>
      )}
      {metadata && (
        <div className='mt-4 flex items-center justify-center gap-3'>
          {metadata}
        </div>
      )}
      {children && <div className='mt-8'>{children}</div>}
    </header>
  );
}

/**
 * 2. ModuleHeader: Used in Index/List pages (left-aligned, compact)
 * Standardizes the title and search bar layout.
 */
export function ModuleHeader({
  title,
  description,
  children,
  titleAs: Title = 'h2',
}: {
  title: string;
  description?: string;
  children?: ReactNode;
  titleAs?: 'h1' | 'h2';
}) {
  return (
    <div className='border-kapwa-border-weak mb-8 border-b pb-6'>
      <div className='flex flex-col justify-between gap-4 md:flex-row md:items-end'>
        <div className='max-w-2xl'>
          <Title className='text-kapwa-text-strong kapwa-heading-lg font-extrabold tracking-tight'>
            {title}
          </Title>
          {description && (
            <p className='text-kapwa-text-support mt-1 text-sm md:text-base'>
              {description}
            </p>
          )}
        </div>
        {children && (
          <div className='w-full shrink-0 md:w-auto'>{children}</div>
        )}
      </div>
    </div>
  );
}

/**
 * 3. DetailSection: Standard container for content blocks
 * Uses the BetterGov style: slate-50 header with uppercase label.
 */

type IconComponent = ComponentType<{ className?: string }>;

export function DetailSection({
  title,
  icon: Icon,
  children,
  className,
  variant = 'default',
}: {
  title: ReactNode;
  icon?: IconComponent;
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'highlighted' | 'compact';
}) {
  const variants = {
    default:
      'bg-kapwa-bg-surface border-kapwa-border-weak border shadow-sm rounded-2xl',
    highlighted:
      'bg-kapwa-bg-surface-brand/30 border-kapwa-border-brand border-2 shadow-md rounded-2xl',
    compact: 'bg-kapwa-bg-surface border-kapwa-border-weak border rounded-lg',
  };

  const headerVariants = {
    default: 'bg-kapwa-bg-surface-raised/50 border-kapwa-border-weak',
    highlighted: 'bg-kapwa-bg-surface-brand/50 border-kapwa-border-brand',
    compact: 'bg-kapwa-bg-surface-raised/30 border-kapwa-border-weak',
  };

  return (
    <section className={cn(variants[variant], 'overflow-hidden', className)}>
      <div
        className={cn(
          headerVariants[variant],
          'flex items-center gap-2 border-b px-6 py-4'
        )}
      >
        {Icon && <Icon className='text-kapwa-text-brand h-4 w-4' />}
        <div className='text-kapwa-text-support flex flex-1 items-center justify-between text-xs font-bold tracking-wide uppercase'>
          {title}
        </div>
      </div>
      <div className='p-6'>{children}</div>
    </section>
  );
}
