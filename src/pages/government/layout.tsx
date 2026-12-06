import { Link, Outlet, useLocation } from 'react-router-dom';

import {
  Building2Icon,
  ChevronRight,
  HomeIcon,
  type LucideIcon,
  UsersIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { PageHeader, SectionBlock } from '@/components/layout';

import { cn } from '@/lib/utils';
import { lguLabels } from '@/lib/lguLabels';

import barangaysData from '@/data/directory/barangays.json';

interface Branch {
  title: string;
  description: string;
  icon: LucideIcon;
  path: string;
}

function BranchLink({
  branch,
  isActive,
}: {
  branch: Branch;
  isActive: boolean;
}) {
  const Icon = branch.icon;

  return (
    <Link
      to={branch.path}
      aria-current={isActive ? 'page' : undefined}
      state={{ scrollToContent: true }}
      className={cn(
        'group flex h-full min-h-11 items-center justify-center rounded-xl border-2 px-2 py-2 text-center transition-colors md:flex-col md:items-start md:justify-between md:rounded-2xl md:p-6 md:text-left',
        isActive
          ? 'bg-kapwa-bg-brand-default border-kapwa-border-brand text-kapwa-text-inverse'
          : 'hover:border-kapwa-border-brand border-kapwa-border-weak bg-kapwa-bg-surface text-kapwa-text-strong'
      )}
    >
      <span className='flex items-center gap-3'>
        <span
          className={cn(
            'hidden rounded-xl p-2.5 md:inline-flex',
            isActive
              ? 'bg-kapwa-bg-surface/20 text-kapwa-text-inverse'
              : 'bg-kapwa-bg-surface-brand-weak text-kapwa-text-brand'
          )}
        >
          <Icon aria-hidden='true' className='h-5 w-5' />
        </span>
        <span className='text-sm leading-tight font-bold md:text-xl md:font-extrabold md:tracking-tight'>
          {branch.title}
        </span>
      </span>
      <span className='mt-4 hidden w-full items-center justify-between gap-4 md:flex'>
        <span
          className={cn(
            'line-clamp-2 text-sm leading-relaxed',
            isActive ? 'text-kapwa-text-inverse' : 'text-kapwa-text-support'
          )}
        >
          {branch.description}
        </span>
        <ChevronRight
          aria-hidden='true'
          className={cn(
            'h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1',
            isActive ? 'text-kapwa-text-inverse' : 'text-kapwa-text-support'
          )}
        />
      </span>
    </Link>
  );
}

export default function GovernmentRootLayout() {
  const location = useLocation();
  const currentPath = location.pathname;
  const { t } = useTranslation('common');

  const branches = [
    {
      title: t('government.electedofficialsTitle', 'Elected Officials'),
      description: t(
        'government.electedofficialsDescription',
        'Meet your Mayor, Vice Mayor, and Councilors.'
      ),
      icon: UsersIcon,
      path: '/government/elected-officials',
    },
    {
      title: t('government.departmentsTitle', 'Departments'),
      description: t(
        'government.departmentsDescription',
        'Services and offices under the Executive branch.'
      ),
      icon: Building2Icon,
      path: '/government/departments',
    },
    {
      title: t('government.barangaysTitle', 'Barangays'),
      description: t(
        'government.barangaysDescription',
        `The ${barangaysData.length} local component units of ${lguLabels.name}.`
      ),
      icon: HomeIcon,
      path: '/government/barangays',
    },
  ];

  return (
    <div className='animate-in fade-in duration-700'>
      {/* Unified Page Header */}
      <PageHeader
        variant='centered'
        titleAs='p'
        title='Government'
        description={`Access information on elected leaders, ${lguLabels.adjective.toLowerCase()} departments, and the ${barangaysData.length} component barangays of ${lguLabels.name}.`}
      />

      <SectionBlock className='pb-kapwa-xs md:pb-kapwa-sm'>
        <nav aria-label='Government sections'>
          <ul className='grid grid-cols-3 gap-2 md:gap-4'>
            {branches.map(branch => (
              <li key={branch.path}>
                <BranchLink
                  branch={branch}
                  isActive={currentPath.includes(branch.path)}
                />
              </li>
            ))}
          </ul>
        </nav>
      </SectionBlock>

      {/* Content Area */}
      <SectionBlock>
        <div className='animate-in fade-in slide-in-from-bottom-4 duration-500'>
          <Outlet />
        </div>
      </SectionBlock>
    </div>
  );
}
