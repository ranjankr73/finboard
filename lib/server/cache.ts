// /lib/server/cache.ts

export type CacheEntry = {
  data: any;
  timestamp: number;
};

const CACHE: Record<string, CacheEntry> = {};

export function getCache(key: string, maxAgeMs: number) {
  const entry = CACHE[key];
  if (!entry) return null;

  const isExpired = Date.now() - entry.timestamp > maxAgeMs;
  if (isExpired) return null;

  return entry.data;
}

export function setCache(key: string, data: any) {
  CACHE[key] = { data, timestamp: Date.now() };
}
