import { useCallback, useEffect, useMemo, useState } from 'react';

import type Fuse from 'fuse.js';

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

let searchIndexPromise: Promise<Fuse<SearchableService>> | null = null;

function loadSearchIndex(): Promise<Fuse<SearchableService>> {
  searchIndexPromise ??= Promise.all([
    import('fuse.js'),
    import('@/data/services/services.json'),
  ]).then(
    ([{ default: FuseClass }, { default: services }]) =>
      new FuseClass(services as SearchableService[], {
        keys: SEARCH_KEYS,
        threshold: 0.3,
      })
  );
  return searchIndexPromise;
}

async function loadFeaturedServices(): Promise<FeaturedService[]> {
  const { default: services } =
    await import('@/data/citizens-charter/merged-services.json');
  return (services as FeaturedService[])
    .filter(s => s.plainLanguageName)
    .slice(0, FEATURED_COUNT);
}

export function useServiceSearch(query: string) {
  const [fuse, setFuse] = useState<Fuse<SearchableService> | null>(null);

  const prepare = useCallback(() => {
    if (fuse) return;
    loadSearchIndex()
      .then(setFuse)
      .catch(() => {
        searchIndexPromise = null;
      });
  }, [fuse]);

  const results = useMemo(
    () => (fuse && query.trim() ? fuse.search(query).map(r => r.item) : []),
    [query, fuse]
  );

  return {
    ready: fuse !== null,
    results,
    visibleResults: results.slice(0, MAX_RESULTS),
    prepare,
  };
}

export function useFeaturedServices(): FeaturedService[] {
  const [featured, setFeatured] = useState<FeaturedService[]>([]);

  useEffect(() => {
    let active = true;
    loadFeaturedServices()
      .then(result => {
        if (active) setFeatured(result);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return featured;
}
