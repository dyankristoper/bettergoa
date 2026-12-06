/**
 * Fetch wrapper with a 5-minute response cache. Concurrent calls for the
 * same URL share one request.
 */
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

interface CachedResponse<T> {
  data: T;
  timestamp: number;
}

const cache = new Map<string, CachedResponse<unknown>>();
const inFlight = new Map<string, Promise<unknown>>();

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const data = (await response.json()) as T;
  cache.set(url, { data, timestamp: Date.now() });
  return data;
}

export async function fetchWithCache<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const cached = cache.get(url);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data as T;
  }

  const pending = inFlight.get(url);
  if (pending) return pending as Promise<T>;

  const request = fetchJson<T>(url, options).finally(() =>
    inFlight.delete(url)
  );
  inFlight.set(url, request);
  return request;
}
