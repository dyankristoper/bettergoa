import { useMemo } from 'react';

import Fuse from 'fuse.js';

import servicesData from '@/data/services/services.json';
import mergedServicesData from '@/data/citizens-charter/merged-services.json';

export interface SearchableService {
  slug: string;
  service?: string;
  office_name?: string;
  office?: string;
  description?: string;
  category?: { name: string; slug: string };
  subcategory?: { name: string; slug: string };
}

export interface FeaturedService {
  slug: string;
  service: string;
  plainLanguageName?: string;
}

const FEATURED_COUNT = 2;
const MAX_RESULTS = 5;

const SEARCH_KEYS = [
  'service',
  'office_name',
  'office',
  'description',
  'category.name',
  'subcategory.name',
];

function pickFeatured(services: FeaturedService[]): FeaturedService[] {
  return services.filter(s => s.plainLanguageName).slice(0, FEATURED_COUNT);
}

export function useServiceSearch(query: string) {
  const fuse = useMemo(
    () =>
      new Fuse(servicesData as SearchableService[], {
        keys: SEARCH_KEYS,
        threshold: 0.3,
      }),
    []
  );

  const results = useMemo(
    () => (query.trim() ? fuse.search(query).map(r => r.item) : []),
    [query, fuse]
  );

  return {
    ready: true,
    results,
    visibleResults: results.slice(0, MAX_RESULTS),
    prepare: () => {},
  };
}

export function useFeaturedServices(): FeaturedService[] {
  return useMemo(
    () => pickFeatured(mergedServicesData as FeaturedService[]),
    []
  );
}
