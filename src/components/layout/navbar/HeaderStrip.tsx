import { FC } from 'react';

import { Link } from 'react-router-dom';

import { useTranslation } from 'react-i18next';

import Ticker from '@/components/ui/Ticker';

import { config } from '@/lib/lguConfig';
import { cn } from '@/lib/utils';

import { LANGUAGES } from '../../../i18n/languages';
import { LanguageType } from '../../../types';

const stripLinkClass =
  'inline-flex h-10 items-center whitespace-nowrap rounded-sm px-1 transition-colors hover:text-kapwa-orange-300 focus-visible:outline-2 focus-visible:outline-kapwa-orange-400';

const LanguageSelect: FC = () => {
  const { i18n } = useTranslation('common');

  return (
    <select
      aria-label='Select language'
      value={i18n.language}
      onChange={e => i18n.changeLanguage(e.target.value as LanguageType)}
      className='h-7 max-w-36 cursor-pointer rounded-md border border-kapwa-brand-600 bg-kapwa-brand-950 px-2 text-kapwa-text-inverse kapwa-body-xs-default transition-colors hover:border-kapwa-brand-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kapwa-orange-400'
    >
      {Object.entries(LANGUAGES).map(([code, lang]) => (
        <option
          key={code}
          value={code}
          className='bg-kapwa-bg-surface text-kapwa-text-strong'
        >
          {lang.nativeName}
        </option>
      ))}
    </select>
  );
};

export const HeaderStrip: FC = () => (
  <div className='bg-kapwa-brand-950 text-kapwa-text-inverse'>
    <div className='container mx-auto flex h-11 items-center justify-between gap-2 px-4 md:h-10 md:gap-4'>
      <Ticker />
      <div className='flex shrink-0 items-center gap-2 kapwa-body-xs-default md:gap-5 lg:gap-4 xl:gap-5'>
        <Link
          to='/join-us'
          className={cn(
            stripLinkClass,
            'hidden text-kapwa-orange-300 hover:text-kapwa-orange-200 lg:inline-flex'
          )}
        >
          Join Us
        </Link>
        <Link
          to='/about'
          className={cn(stripLinkClass, 'hidden lg:inline-flex')}
        >
          About
        </Link>
        <a
          href={config.lgu.officialWebsite}
          target='_blank'
          rel='noopener noreferrer'
          className={stripLinkClass}
        >
          <span className='sm:hidden'>{config.lgu.name}</span>
          <span className='hidden sm:inline'>
            {config.lgu.name} Official Page
          </span>
        </a>
        <a
          href={config.lgu.provinceWebsite}
          target='_blank'
          rel='noopener noreferrer'
          className={cn(stripLinkClass, 'hidden md:inline-flex')}
        >
          {config.lgu.province} Official Page
        </a>
        <a
          href='tel:911'
          aria-label='Emergency: call 911'
          className='group inline-flex min-h-11 items-center rounded-full focus-visible:outline-hidden md:min-h-8'
        >
          <span className='inline-flex h-7 items-center whitespace-nowrap rounded-full bg-kapwa-bg-surface px-2.5 font-bold text-kapwa-red-700 transition-colors group-hover:bg-kapwa-red-50 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-kapwa-orange-400 md:h-8 md:px-4'>
            Emergency 911
          </span>
        </a>
        <LanguageSelect />
      </div>
    </div>
  </div>
);
