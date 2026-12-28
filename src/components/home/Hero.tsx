import { FC, KeyboardEvent, memo, useId, useMemo, useState } from 'react';

import { Link, useNavigate } from 'react-router-dom';

import {
  BarChart3Icon,
  BuildingIcon,
  DollarSignIcon,
  FileTextIcon,
  GavelIcon,
  LucideIcon,
  ShoppingBagIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

import SearchInput from '@/components/ui/SearchInput';

import { showFinancialReports } from '@/lib/dataAvailability';
import { config } from '@/lib/lguConfig';

import {
  SearchableService,
  useFeaturedServices,
  useServiceSearch,
} from './useHeroData';

interface QuickAccessCard {
  title: string;
  description: string;
  to: string;
  icon: LucideIcon;
}

function useQuickAccessCards(): QuickAccessCard[] {
  const { t } = useTranslation('common');

  return useMemo(() => {
    const legislationOrGovernment: QuickAccessCard = config.features.openLGU
      ? {
          title: t('hero.legislation'),
          description: t('hero.legislationDesc'),
          to: '/openlgu',
          icon: GavelIcon,
        }
      : {
          title: t('hero.government'),
          description: t('hero.governmentDesc'),
          to: '/government/elected-officials',
          icon: GavelIcon,
        };

    const statistics: QuickAccessCard[] = config.features.statistics
      ? [
          {
            title: t('hero.statistics'),
            description: t('hero.statisticsDesc'),
            to: '/statistics',
            icon: BarChart3Icon,
          },
        ]
      : [];

    // Procurement stands in until there are financial figures to report.
    const funds: QuickAccessCard = showFinancialReports()
      ? {
          title: t('hero.financialReports'),
          description: t('hero.financialReportsDesc'),
          to: '/transparency/financial',
          icon: DollarSignIcon,
        }
      : {
          title: t('hero.procurement'),
          description: t('hero.procurementDesc'),
          to: '/transparency/procurement',
          icon: ShoppingBagIcon,
        };

    return [
      funds,
      {
        title: t('hero.infrastructure'),
        description: t('hero.infrastructureDesc'),
        to: '/transparency/infrastructure',
        icon: BuildingIcon,
      },
      legislationOrGovernment,
      ...statistics,
    ];
  }, [t]);
}

const QuickAccessLink = memo(function QuickAccessLink({
  card,
}: {
  card: QuickAccessCard;
}) {
  const Icon = card.icon;
  return (
    <Link
      to={card.to}
      className='flex items-start gap-3 rounded-lg border border-kapwa-brand-600 p-4 transition-colors hover:border-kapwa-brand-400 hover:bg-kapwa-brand-700'
    >
      <span className='flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-kapwa-orange-400 text-kapwa-brand-950'>
        <Icon aria-hidden='true' className='h-5 w-5' />
      </span>
      <span className='flex flex-col'>
        <span className='text-kapwa-text-inverse kapwa-body-md-strong'>
          {card.title}
        </span>
        <span className='text-kapwa-brand-100 kapwa-body-sm-default'>
          {card.description}
        </span>
      </span>
    </Link>
  );
});

function serviceTitle(service: SearchableService) {
  return service.service || service.office_name || service.office;
}

const Hero: FC = () => {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const listboxId = useId();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const { ready, results, visibleResults, prepare } = useServiceSearch(query);
  const featuredServices = useFeaturedServices();
  const quickAccessCards = useQuickAccessCards();
  const showResults = query.trim().length > 0;

  const handleChangeValue = (value: string) => {
    prepare();
    setQuery(value);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!showResults || visibleResults.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(i => (i + 1) % visibleResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(
        i => (i - 1 + visibleResults.length) % visibleResults.length
      );
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      navigate(`/services/${visibleResults[activeIndex].slug}`);
    }
  };

  return (
    <div className='bg-kapwa-brand-700 py-12 text-kapwa-text-inverse md:py-20 [&_:focus-visible]:outline-kapwa-orange-400'>
      <div className='container mx-auto px-4'>
        <div className='grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]'>
          <div>
            <h1 className='mb-4 text-kapwa-text-inverse kapwa-heading-xl'>
              {t('hero.title')}
            </h1>
            <p className='mb-8 max-w-xl text-kapwa-brand-100 kapwa-body-md-default'>
              {t('hero.subtitle')}
            </p>

            <div className='mb-4'>
              <label htmlFor='hero-service-search' className='sr-only'>
                {t('hero.searchLabel')}
              </label>
              <SearchInput
                id='hero-service-search'
                role='combobox'
                aria-expanded={showResults && results.length > 0}
                aria-controls={listboxId}
                aria-autocomplete='list'
                aria-label={t('hero.searchLabel')}
                value={query}
                onChangeValue={handleChangeValue}
                onKeyDown={handleKeyDown}
                onFocus={prepare}
                aria-activedescendant={
                  activeIndex >= 0
                    ? `${listboxId}-opt-${visibleResults[activeIndex]?.slug}`
                    : undefined
                }
                placeholder={t('hero.searchPlaceholder')}
                inputClassName='bg-kapwa-bg-surface placeholder:text-kapwa-text-support focus:border-kapwa-orange-400 focus:bg-kapwa-bg-surface focus-visible:ring-kapwa-orange-400/60'
              />
            </div>

            <div role='status' aria-live='polite' className='sr-only'>
              {showResults && ready
                ? `${results.length} result${results.length === 1 ? '' : 's'}`
                : ''}
            </div>

            {showResults && results.length > 0 && (
              <ul
                id={listboxId}
                role='listbox'
                aria-label='Matching services'
                className='max-h-80 overflow-y-auto rounded-lg bg-kapwa-bg-surface text-kapwa-text-strong shadow-md'
              >
                {visibleResults.map((hit, index) => (
                  <li
                    key={hit.slug}
                    id={`${listboxId}-opt-${hit.slug}`}
                    role='option'
                    aria-selected={index === activeIndex}
                  >
                    <Link
                      to={`/services/${hit.slug}`}
                      className={`block border-b border-kapwa-border-weak p-3 last:border-none hover:bg-kapwa-bg-hover focus-visible:bg-kapwa-bg-hover ${
                        index === activeIndex ? 'bg-kapwa-bg-hover' : ''
                      }`}
                    >
                      <strong>{serviceTitle(hit)}</strong>
                      {hit.description && (
                        <p className='text-kapwa-text-support kapwa-body-sm-default'>
                          {hit.description}
                        </p>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {showResults && ready && results.length === 0 && (
              <p className='rounded-lg bg-kapwa-bg-surface px-4 py-3 text-kapwa-text-strong kapwa-body-sm-default'>
                {t('hero.noResults')}
              </p>
            )}

            <ul className='mt-4 flex min-h-9 flex-wrap gap-2'>
              {featuredServices.map(service => (
                <li key={service.slug}>
                  <Link
                    to={`/services/${service.slug}`}
                    className='inline-flex min-h-9 items-center gap-2 rounded-full border border-kapwa-brand-400 px-3 py-1.5 text-kapwa-brand-50 kapwa-body-sm-default transition-colors hover:border-kapwa-brand-200 hover:bg-kapwa-brand-800'
                  >
                    <FileTextIcon
                      aria-hidden='true'
                      className='h-4 w-4 shrink-0'
                    />
                    {service.plainLanguageName || service.service}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <section
            aria-labelledby='hero-quick-access'
            className='rounded-xl border border-kapwa-brand-600 bg-kapwa-brand-800 p-6'
          >
            <h2
              id='hero-quick-access'
              className='mb-4 text-kapwa-text-inverse kapwa-heading-md'
            >
              {t('hero.quickAccess')}
            </h2>
            <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1'>
              {quickAccessCards.map(card => (
                <QuickAccessLink key={card.to} card={card} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Hero;
