// /lib/server/alphaClient.ts

import { getCache, setCache } from "./cache";
import { validateFunction, validateSymbol } from "./validate";

const API_KEY = process.env.ALPHA_VANTAGE_API_KEY;
if (!API_KEY) {
  throw new Error("Missing ALPHA_VANTAGE_API_KEY environment variable");
}
const BASE_URL = "https://www.alphavantage.co/query";
const CACHE_TTL = 1000 * 60 * 60; // 1 hour default

export async function alphaFetch(params: Record<string, string>) {
  const fn = validateFunction(params.function);
  if (!fn) throw new Error("Invalid function");

  let symbol = validateSymbol(params.symbol ?? null);
  if (params.symbol && !symbol) throw new Error("Invalid symbol");

  // Construct actual request URL
  const url = new URL(BASE_URL);
  url.searchParams.set("function", fn);
  if (symbol) url.searchParams.set("symbol", symbol);
  for (const [k, v] of Object.entries(params)) {
    if (k !== "function" && k !== "symbol") url.searchParams.set(k, v);
  }
  url.searchParams.set("apikey", API_KEY as string);

  const cacheKey = url.toString();
  const cached = getCache(cacheKey, CACHE_TTL);

  if (cached) return { data: cached, source: "cache" };

  const res = await fetch(url.toString());
  const json = await res.json();

  // Handle AlphaVantage throttling
  if (json.Note || json.Information) {
    if (cached) {
      return { data: cached, source: "stale-cache", warning: "API throttled" };
    }
    throw new Error("API limit exceeded");
  }

  setCache(cacheKey, json);

  return { data: json, source: "api" };
}
