import { useState } from 'react';

import {
  Outlet,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';

import { useQueryState } from 'nuqs';

import { PageHeader } from '@/components/layout';
import { SidebarLayout } from '@/components/layout/SidebarLayout';
import SearchInput from '@/components/ui/SearchInput';
import { isCharterCollected, normalizeCategorySlug } from '@/lib/services';

import serviceCategories from '@/data/service_categories.json';

import ServicesSidebar from './components/ServicesSidebar';

// Additional filter types
export type ServiceSource = 'citizens-charter' | 'community' | 'all';
export type ClassificationFilter = 'Simple' | 'Complex' | 'all';

export interface ServicesOutletContext {
  searchQuery: string;
  selectedCategorySlug: string;
  selectedOfficeDivision: string;
  selectedSource: ServiceSource;
  selectedClassification: ClassificationFilter;
  setOfficeDivision: (division: string) => void;
  setSource: (source: ServiceSource) => void;
  setClassification: (classification: ClassificationFilter) => void;
}

export default function ServicesLayout() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const isIndexPage =
    location.pathname === '/services' || location.pathname === '/services/';

  // The URL is the only source of the selected category. A missing or unknown
  // value shows all services; legacy slugs resolve to their current category.
  const categoryFromUrl = normalizeCategorySlug(
    searchParams.get('category') ?? ''
  );
  const selectedCategorySlug = serviceCategories.categories.some(
    category => category.slug === categoryFromUrl
  )
    ? categoryFromUrl
    : 'all';

  const handleCategoryChange = (slug: string) => {
    // Always the list: from a service page, only changing the query would
    // leave that service on screen.
    navigate(`/services?category=${slug}`);
  };

  const [searchQuery, setSearchQuery] = useQueryState('search', {
    defaultValue: '',
  });

  // New filter states
  const [selectedOfficeDivision, setSelectedOfficeDivision] = useState('all');
  const [selectedSource, setSelectedSource] = useState<ServiceSource>('all');
  const [selectedClassification, setSelectedClassification] =
    useState<ClassificationFilter>('all');

  const charterCollected = isCharterCollected();

  return (
    <SidebarLayout
      collapsible={true}
      defaultCollapsed={!isIndexPage}
      contentVariant={isIndexPage ? 'card' : 'plain'}
      headerNode={
        isIndexPage ? (
          <PageHeader
            variant='hero'
            title='Local Government Services'
            description={
              charterCollected
                ? 'Explore official municipal services from the Citizens Charter and community contributions. Choose a category to filter or search below.'
                : undefined
            }
            actions={
              <SearchInput
                placeholder={
                  charterCollected
                    ? 'Search for services (e.g., Business Permit)...'
                    : 'Search services'
                }
                value={searchQuery}
                onChangeValue={setSearchQuery}
                size='md'
              />
            }
          />
        ) : undefined
      }
      sidebar={
        <ServicesSidebar
          selectedCategorySlug={selectedCategorySlug}
          handleCategoryChange={handleCategoryChange}
        />
      }
    >
      <Outlet
        context={{
          searchQuery,
          selectedCategorySlug,
          selectedOfficeDivision,
          selectedSource,
          selectedClassification,
          setOfficeDivision: setSelectedOfficeDivision,
          setSource: setSelectedSource,
          setClassification: setSelectedClassification,
        }}
      />
    </SidebarLayout>
  );
}
