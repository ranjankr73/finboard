import axios, { AxiosError } from 'axios';

type CacheEntry = {
  data: any;
  expiresAt: number;
};

const cache = new Map<string, CacheEntry>();

/**
 * Custom error class for API fetch failures
 */
export class FetchError extends Error {
  constructor(
    public statusCode: number | null,
    message: string,
    public isRateLimit: boolean = false
  ) {
    super(message);
    this.name = 'FetchError';
  }
}

/**
 * Fetch with caching & rate limit handling.
 * key: unique cache key (e.g. apiUrl + JSON.stringify(params))
 * ttlSeconds: how long to cache result
 */
export async function fetchWithCache(key: string, url: string, ttlSeconds = 10) {
  const now = Date.now();
  const entry = cache.get(key);
  if (entry && entry.expiresAt > now) {
    console.log(`[Cache Hit] ${url}`);
    return entry.data;
  }

  try {
    console.log(`[Fetching] ${url}`);
    const res = await axios.get(url, { timeout: 8000 });
    const data = res.data;
    cache.set(key, { data, expiresAt: now + ttlSeconds * 1000 });
    return data;
  } catch (err: any) {
    // Rate-limit detection
    if (err.response && err.response.status === 429) {
      throw new FetchError(429, 'Rate limit exceeded. Please wait before retrying.', true);
    }
    
    // Network/timeout errors
    if (err.code === 'ECONNABORTED') {
      throw new FetchError(null, 'Request timeout. API took too long to respond.');
    }

    // Other HTTP errors
    if (err.response && err.response.status) {
      throw new FetchError(
        err.response.status,
        `API error: ${err.response.statusText || 'Unknown error'}`
      );
    }

    // Network errors
    if (err.message) {
      throw new FetchError(null, err.message);
    }

    throw new FetchError(null, 'Failed to fetch data');
  }
}

/**
 * Clear cache for a specific URL or all cache
 */
export function clearCache(url?: string): void {
  if (url) {
    cache.delete(url);
  } else {
    cache.clear();
  }
}

/**
 * Get value from nested object using dot notation
 * Example: getNestedValue({ a: { b: { c: 5 } } }, 'a.b.c') => 5
 */
export function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, part) => {
    if (current === null || current === undefined) return undefined;
    return current[part];
  }, obj);
}

/**
 * Normalize API response for chart/table rendering
 */
export function normalizeData(data: any): Record<string, any>[] {
  // If it's already an array, use it
  if (Array.isArray(data)) {
    return data;
  }

  // If it has a .data array, use that
  if (data && typeof data === 'object' && Array.isArray(data.data)) {
    return data.data;
  }

  // If it's a single object, wrap it
  if (data && typeof data === 'object') {
    return [data];
  }

  return [];
}
