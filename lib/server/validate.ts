// /lib/server/validate.ts

// Allowed AlphaVantage functions
export const ALLOWED_FUNCTIONS = new Set([
  "TIME_SERIES_DAILY",
  "TIME_SERIES_WEEKLY",
  "TIME_SERIES_MONTHLY",
  "TIME_SERIES_INTRADAY",
  "GLOBAL_QUOTE",
  "MARKET_STATUS",
  "SYMBOL_SEARCH",
  "OVERVIEW",
  "INCOME_STATEMENT",
  "BALANCE_SHEET",
  "CASH_FLOW"
]);

// Validate ticker symbol
export function validateSymbol(symbol: string | null) {
  if (!symbol) return null;
  if (!/^[A-Za-z0-9\.\-]{1,10}$/.test(symbol)) return null;
  return symbol.toUpperCase();
}

// Validate AV function
export function validateFunction(fn: string | null) {
  if (!fn) return null;
  if (!ALLOWED_FUNCTIONS.has(fn)) return null;
  return fn;
}
