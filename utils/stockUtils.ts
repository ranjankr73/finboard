// utils/stockUtils.ts

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export interface StockDataPoint {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const normalizeKey = (key: string) =>
  key.replace(/([A-Z])/g, "_$1").toLowerCase().replace(/^_/, "");

const cleanObject = (obj: any) => {
  const out: any = {};
  for (const [k, v] of Object.entries(obj)) {
    const newKey = normalizeKey(k);
    const num = Number(v);
    out[newKey] = isNaN(num) ? (v === "None" ? null : v) : num;
  }
  return out;
};

/**
 * Small helper to handle both:
 * - raw AlphaVantage JSON
 * - wrapped { data, source } from /api/av
 */
const unwrapPayload = (json: any) => (json && json.data ? json.data : json);

/* -------------------------------------------------------------------------- */
/*  TIME SERIES (Daily / Weekly / Monthly)                                    */
/* -------------------------------------------------------------------------- */

/**
 * For line / area chart usage with time as x-axis.
 */
export const parseStockData = (json: any): StockDataPoint[] => {
  const payload = unwrapPayload(json);
  const key = Object.keys(payload || {}).find((k) =>
    k.toLowerCase().includes("time series")
  );
  if (!key || !payload[key]) return [];

  const ts = payload[key];

  return Object.entries(ts)
    .map(([time, values]: any) => ({
      time,
      open: Number(values["1. open"]),
      high: Number(values["2. high"]),
      low: Number(values["3. low"]),
      close: Number(values["4. close"]),
      volume: Number(values["5. volume"]),
    }))
    .reverse();
};

/**
 * Unified time series normalizer: returns:
 * [
 *   { date, open, high, low, close, volume }
 * ]
 */
export function normalizeAlphaVantageTimeSeries(json: any) {
  const payload = unwrapPayload(json);
  const key = Object.keys(payload || {}).find((k) =>
    k.toLowerCase().includes("time series")
  );
  if (!key) return [];

  const ts = payload[key];

  return Object.entries(ts).map(([date, v]: any) => ({
    date,
    open: Number(v["1. open"]),
    high: Number(v["2. high"]),
    low: Number(v["3. low"]),
    close: Number(v["4. close"]),
    volume: Number(v["5. volume"]),
  }));
}

/* -------------------------------------------------------------------------- */
/*  SEARCH ENDPOINT (SYMBOL_SEARCH)                                           */
/* -------------------------------------------------------------------------- */

function normalizeSymbolSearch(json: any) {
  const payload = unwrapPayload(json);
  if (!payload.bestMatches) return null;

  return payload.bestMatches.map((m: any) => ({
    symbol: m["1. symbol"],
    name: m["2. name"],
    type: m["3. type"],
    region: m["4. region"],
    market_open: m["5. marketOpen"],
    market_close: m["6. marketClose"],
    timezone: m["7. timezone"],
    currency: m["8. currency"],
    match_score: Number(m["9. matchScore"]),
  }));
}

/* -------------------------------------------------------------------------- */
/*  MARKET STATUS                                                             */
/* -------------------------------------------------------------------------- */

function normalizeMarketStatus(json: any) {
  const payload = unwrapPayload(json);
  if (!payload.markets) return null;

  return payload.markets.map((m: any) => ({
    region: m.region,
    market_type: m.market_type,
    exchanges: m.primary_exchanges,
    open: m.local_open,
    close: m.local_close,
    status: m.current_status,
    notes: m.notes,
  }));
}

/* -------------------------------------------------------------------------- */
/*  GLOBAL QUOTE                                                              */
/* -------------------------------------------------------------------------- */

function normalizeGlobalQuote(json: any) {
  const payload = unwrapPayload(json);
  const quote = payload["Global Quote"];
  if (!quote) return null;

  const mapped: any = {
    symbol: quote["01. symbol"],
    open: Number(quote["02. open"]),
    high: Number(quote["03. high"]),
    low: Number(quote["04. low"]),
    price: Number(quote["05. price"]),
    volume: Number(quote["06. volume"]),
    latest_trading_day: quote["07. latest trading day"],
    previous_close: Number(quote["08. previous close"]),
    change: Number(quote["09. change"]),
    change_percent: quote["10. change percent"],
  };

  return [mapped];
}

/* -------------------------------------------------------------------------- */
/*  TOP GAINERS / LOSERS / MOST ACTIVE                                       */
/*  (TOP_GAINERS_LOSERS)                                                      */
/* -------------------------------------------------------------------------- */

function normalizeTopMovers(json: any) {
  const payload = unwrapPayload(json);
  const hasTopMovers =
    payload.top_gainers || payload.top_losers || payload.top_actively_traded;
  if (!hasTopMovers) return null;

  const normalizeList = (list: any[] | undefined, category: string) =>
    (list ?? []).map(cleanObject).map((row) => ({ ...row, category }));

  const rows = [
    ...normalizeList(payload.top_gainers, "gainer"),
    ...normalizeList(payload.top_losers, "loser"),
    ...normalizeList(payload.top_actively_traded, "active"),
  ];

  return rows;
}

/* -------------------------------------------------------------------------- */
/*  OVERVIEW (Fundamentals)                                                   */
/* -------------------------------------------------------------------------- */

function normalizeOverview(json: any) {
  const payload = unwrapPayload(json);
  if (!(payload.Symbol && payload.AssetType && payload.Name)) return null;

  const normalized: any = {};

  for (const [k, v] of Object.entries(payload)) {
    const nk = normalizeKey(k);
    const num = Number(v);
    normalized[nk] = isNaN(num) ? v : num;
  }

  return [normalized]; // array for TableWidget/CardWidget compatibility
}

/* -------------------------------------------------------------------------- */
/*  INCOME STATEMENT                                                          */
/* -------------------------------------------------------------------------- */

function normalizeIncomeStatement(json: any) {
  const payload = unwrapPayload(json);
  if (!payload.annualReports || !payload.symbol) return null;

  return [
    {
      symbol: payload.symbol,
      annualReports: payload.annualReports.map(cleanObject),
      quarterlyReports: payload.quarterlyReports?.map(cleanObject) || [],
    },
  ];
}

/* -------------------------------------------------------------------------- */
/*  BALANCE SHEET                                                             */
/* -------------------------------------------------------------------------- */

function normalizeBalanceSheet(json: any) {
  const payload = unwrapPayload(json);
  if (!payload.annualReports || !payload.symbol) return null;

  return [
    {
      symbol: payload.symbol,
      annualReports: payload.annualReports.map(cleanObject),
      quarterlyReports: payload.quarterlyReports?.map(cleanObject) || [],
    },
  ];
}

/* -------------------------------------------------------------------------- */
/*  CASH FLOW                                                                 */
/* -------------------------------------------------------------------------- */

function normalizeCashFlow(json: any) {
  const payload = unwrapPayload(json);
  if (!payload.annualReports || !payload.symbol) return null;

  return [
    {
      symbol: payload.symbol,
      annualReports: payload.annualReports.map(cleanObject),
      quarterlyReports: payload.quarterlyReports?.map(cleanObject) || [],
    },
  ];
}

/* -------------------------------------------------------------------------- */
/*  DISPATCHER — MAIN EXPORT                                                  */
/* -------------------------------------------------------------------------- */

export function normalizeAlphaVantage(json: any) {
  if (!json) return [];

  // Order matters—check from most-unique → least-unique
  const handlers = [
    normalizeSymbolSearch,
    normalizeMarketStatus,
    normalizeGlobalQuote,
    normalizeTopMovers,
    normalizeOverview,
    normalizeIncomeStatement,
    normalizeBalanceSheet,
    normalizeCashFlow,
  ];

  for (const handler of handlers) {
    const result = handler(json);
    if (result) return result;
  }

  // time series fallback
  const ts = normalizeAlphaVantageTimeSeries(json);
  if (ts.length > 0) return ts;

  return [];
}
