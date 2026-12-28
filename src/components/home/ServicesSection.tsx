import { FC, memo, useMemo } from 'react';

import { Link } from 'react-router-dom';

import { ArrowRightIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Card, CardContent, CardGrid } from '@/components/ui/Card';
import { getCategoryIcon } from '@/lib/serviceIcons';
import { getServicesCountByCategory } from '@/lib/services';

import serviceCategories from '../../data/service_categories.json';

interface Category {
  name: string;
  slug: string;
  description: string;
}

const CategoryCard = memo(function CategoryCard({
  category,
  linkLabel,
  emptyLabel,
}: {
  category: Category & { serviceCount: number };
  linkLabel: string;
  emptyLabel: string;
}) {
  const Icon = getCategoryIcon(category.name);
  return (
    <Link to={`/services?category=${category.slug}`} className='group h-full'>
      <Card hover className='h-full'>
        <CardContent className='flex h-full flex-col p-6'>
          <div className='mb-4 flex items-start'>
            <div className='bg-kapwa-bg-surface text-kapwa-text-brand group-hover:bg-kapwa-bg-brand-default group-hover:text-kapwa-text-inverse rounded-lg p-3 transition-colors'>
              <Icon aria-hidden='true' className='h-6 w-6' />
            </div>
          </div>

          <h3 className='group-hover:text-kapwa-text-brand text-kapwa-text-strong mb-2 text-lg font-bold'>
            {category.name}
          </h3>

          <p className='text-kapwa-text-support mb-6 line-clamp-3 flex-1 text-sm'>
            {category.description}
          </p>

          {category.serviceCount > 0 ? (
            <div className='text-kapwa-text-brand group-hover:text-kapwa-text-brand-bold flex items-center text-sm font-medium group-hover:underline'>
              {linkLabel}
              <ArrowRightIcon
                aria-hidden='true'
                className='ml-1 h-4 w-4 transition-transform group-hover:translate-x-1'
              />
            </div>
          ) : (
            <div className='text-kapwa-text-support text-sm font-medium'>
              {emptyLabel}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
});

const ServicesSection: FC = () => {
  const { t } = useTranslation('common');

  // Cast JSON data to new Interface
  const categories = serviceCategories.categories as Category[];

  // Calculate service count per category from the services data
  const categoriesWithCount = useMemo(() => {
    const counts = getServicesCountByCategory();
    return categories.map(cat => ({
      ...cat,
      serviceCount: counts[cat.slug] ?? 0,
    }));
  }, [categories]);

  // Show 8 categories for even 4x2 grid
  const displayedCategories = categoriesWithCount.slice(0, 8);

  return (
    <section className='bg-kapwa-bg-surface py-12'>
      <div className='container mx-auto px-4'>
        <div className='mb-12 text-center'>
          <h2 className='text-kapwa-text-strong mb-4 kapwa-heading-lg font-bold'>
            {t('services.governmentServices')}
          </h2>
          <p className='text-kapwa-text-support mx-auto max-w-2xl'>
            {t('services.description')}
          </p>
        </div>

        {/* Using documented CardGrid pattern */}
        <CardGrid columns={4}>
          {displayedCategories.map(category => (
            <CategoryCard
              key={category.slug}
              category={category}
              linkLabel={t('services.viewAllCategory')}
              emptyLabel={t('services.notYetListed')}
            />
          ))}
        </CardGrid>

        <div className='mt-10 text-center'>
          <Link
            to='/services?category=all'
            className='bg-kapwa-bg-brand-default hover:bg-kapwa-bg-brand-hover focus:ring-kapwa-border-brand text-kapwa-text-inverse inline-flex items-center justify-center rounded-lg px-6 py-3 font-medium shadow-sm transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-hidden'
          >
            {t('services.viewAll')}
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
