import { WidgetConfig } from "@/store/useDashboardStore";
import { v4 as uuidv4 } from "uuid";

/* -------------------------------------------------------------------------- */
/*  AlphaVantage Helpers                                                      */
/* -------------------------------------------------------------------------- */

const API_BASE =
  process.env.NEXT_PUBLIC_STOCK_API_BASE_URL ||
  "https://www.alphavantage.co/query";
const API_KEY = process.env.NEXT_PUBLIC_STOCK_API_KEY || "demo";

function avUrl(params: Record<string, string>): string {
  const usp = new URLSearchParams({ ...params, apikey: API_KEY });
  return `${API_BASE}?${usp.toString()}`;
}

/* -------------------------------------------------------------------------- */
/*  Base Widget Factory                                                       */
/* -------------------------------------------------------------------------- */

const base = (
  title: string,
  displayMode: WidgetConfig["displayMode"],
  overrides: Partial<WidgetConfig> = {}
): WidgetConfig => ({
  id: uuidv4(),
  title,
  displayMode,
  apiUrl: "",
  refreshIntervalSeconds: 3600,
  fields: [],
  layout: { x: 0, y: 9999, w: 4, h: 6 },
  ...overrides,
});

/* -------------------------------------------------------------------------- */
/*  TIME SERIES: DAILY / WEEKLY / MONTHLY                                     */
/*  Normalized shape: [{ date, open, high, low, close, volume }]             */
/* -------------------------------------------------------------------------- */

export const dailySeriesUrl = (symbol: string) =>
  avUrl({
    function: "TIME_SERIES_DAILY",
    symbol,
    outputsize: "compact",
  });

export const weeklySeriesUrl = (symbol: string) =>
  avUrl({
    function: "TIME_SERIES_WEEKLY",
    symbol,
  });

export const monthlySeriesUrl = (symbol: string) =>
  avUrl({
    function: "TIME_SERIES_MONTHLY",
    symbol,
  });

/* ---------- Daily ---------- */

export function templateDailyPriceChart(symbol: string): WidgetConfig {
  return base(`${symbol} — Daily Close Price`, "chart", {
    apiUrl: dailySeriesUrl(symbol),
    fields: ["close"],
    chartType: "line",
  });
}

export function templateDailyCandleChart(symbol: string): WidgetConfig {
  return base(`${symbol} — Daily Candlestick`, "chart", {
    apiUrl: dailySeriesUrl(symbol),
    fields: ["open", "high", "low", "close"],
    chartType: "candlestick",
  });
}

export function templateDailyVolumeChart(symbol: string): WidgetConfig {
  return base(`${symbol} — Daily Volume`, "chart", {
    apiUrl: dailySeriesUrl(symbol),
    fields: ["volume"],
    chartType: "area",
  });
}

export function templateDailyPriceSummaryCard(symbol: string): WidgetConfig {
  return base(`${symbol} — Daily Summary`, "card", {
    apiUrl: dailySeriesUrl(symbol),
    fields: ["close", "open", "high", "low", "volume"],
  });
}

export function templateDailyTable(symbol: string): WidgetConfig {
  return base(`${symbol} — Daily Historical Prices`, "table", {
    apiUrl: dailySeriesUrl(symbol),
    fields: ["date", "open", "high", "low", "close", "volume"],
    tablePageSize: 50,
  });
}

/* ---------- Weekly ---------- */

export function templateWeeklyPriceChart(symbol: string): WidgetConfig {
  return base(`${symbol} — Weekly Close Price`, "chart", {
    apiUrl: weeklySeriesUrl(symbol),
    fields: ["close"],
    chartType: "line",
  });
}

export function templateWeeklyCandleChart(symbol: string): WidgetConfig {
  return base(`${symbol} — Weekly Candlestick`, "chart", {
    apiUrl: weeklySeriesUrl(symbol),
    fields: ["open", "high", "low", "close"],
    chartType: "candlestick",
  });
}

export function templateWeeklyVolumeChart(symbol: string): WidgetConfig {
  return base(`${symbol} — Weekly Volume`, "chart", {
    apiUrl: weeklySeriesUrl(symbol),
    fields: ["volume"],
    chartType: "area",
  });
}

export function templateWeeklyPriceSummaryCard(symbol: string): WidgetConfig {
  return base(`${symbol} — Weekly Summary`, "card", {
    apiUrl: weeklySeriesUrl(symbol),
    fields: ["close", "open", "high", "low", "volume"],
  });
}

export function templateWeeklyTable(symbol: string): WidgetConfig {
  return base(`${symbol} — Weekly Historical Prices`, "table", {
    apiUrl: weeklySeriesUrl(symbol),
    fields: ["date", "open", "high", "low", "close", "volume"],
    tablePageSize: 50,
  });
}

/* ---------- Monthly ---------- */

export function templateMonthlyPriceChart(symbol: string): WidgetConfig {
  return base(`${symbol} — Monthly Close Price`, "chart", {
    apiUrl: monthlySeriesUrl(symbol),
    fields: ["close"],
    chartType: "line",
    refreshIntervalSeconds: 86400,
  });
}

export function templateMonthlyCandleChart(symbol: string): WidgetConfig {
  return base(`${symbol} — Monthly Candlestick`, "chart", {
    apiUrl: monthlySeriesUrl(symbol),
    fields: ["open", "high", "low", "close"],
    chartType: "candlestick",
    refreshIntervalSeconds: 86400,
  });
}

export function templateMonthlyVolumeChart(symbol: string): WidgetConfig {
  return base(`${symbol} — Monthly Volume`, "chart", {
    apiUrl: monthlySeriesUrl(symbol),
    fields: ["volume"],
    chartType: "area",
    refreshIntervalSeconds: 86400,
  });
}

export function templateMonthlyPriceSummaryCard(symbol: string): WidgetConfig {
  return base(`${symbol} — Monthly Summary`, "card", {
    apiUrl: monthlySeriesUrl(symbol),
    fields: ["close", "open", "high", "low", "volume"],
    refreshIntervalSeconds: 86400,
  });
}

export function templateMonthlyTable(symbol: string): WidgetConfig {
  return base(`${symbol} — Monthly Historical Prices`, "table", {
    apiUrl: monthlySeriesUrl(symbol),
    fields: ["date", "open", "high", "low", "close", "volume"],
    tablePageSize: 50,
    refreshIntervalSeconds: 86400,
  });
}

/* -------------------------------------------------------------------------- */
/*  GLOBAL QUOTE                                                              */
/*  Normalized shape: { symbol, price, change, change_percent, ... }          */
/* -------------------------------------------------------------------------- */

export const globalQuoteUrl = (symbol: string) =>
  avUrl({
    function: "GLOBAL_QUOTE",
    symbol,
  });

export function templateGlobalQuoteCard(symbol: string): WidgetConfig {
  return base(`${symbol} — Live Price`, "card", {
    apiUrl: globalQuoteUrl(symbol),
    refreshIntervalSeconds: 60,
    fields: [
      "price",
      "change",
      "change_percent",
      "open",
      "high",
      "low",
      "previous_close",
      "volume",
    ],
  });
}

export function templateGlobalQuoteTable(symbol: string): WidgetConfig {
  return base(`${symbol} — Live Quote Table`, "table", {
    apiUrl: globalQuoteUrl(symbol),
    refreshIntervalSeconds: 60,
    fields: [
      "symbol",
      "price",
      "change",
      "change_percent",
      "open",
      "high",
      "low",
      "previous_close",
      "volume",
      "latest_trading_day",
    ],
  });
}

export function templateGlobalQuoteMiniCard(symbol: string): WidgetConfig {
  return base(`${symbol} — Watchlist Card`, "card", {
    apiUrl: globalQuoteUrl(symbol),
    refreshIntervalSeconds: 60,
    fields: ["price", "change_percent"],
    layout: { x: 0, y: 9999, w: 2, h: 3 },
  });
}

/* -------------------------------------------------------------------------- */
/*  MARKET STATUS                                                             */
/*  Normalized shape: [ { region, market_type, exchanges, open, close, ... } ]*/
/* -------------------------------------------------------------------------- */

export const marketStatusUrl = () =>
  avUrl({
    function: "MARKET_STATUS",
  });

export function templateMarketStatusTable(): WidgetConfig {
  return base(`Global Market Status`, "table", {
    apiUrl: marketStatusUrl(),
    fields: ["region", "market_type", "exchanges", "open", "close", "status"],
    tablePageSize: 20,
    refreshIntervalSeconds: 300,
  });
}

export function templateMarketStatusCard(): WidgetConfig {
  return base(`Market Status — Summary`, "card", {
    apiUrl: marketStatusUrl(),
    fields: ["region", "status", "open", "close"],
    layout: { x: 0, y: 9999, w: 3, h: 4 },
    refreshIntervalSeconds: 300,
  });
}

export function templateMarketOverview(): WidgetConfig {
  return base(`Global Markets Overview`, "table", {
    apiUrl: marketStatusUrl(),
    fields: ["region", "status"],
    tablePageSize: 15,
    layout: { x: 0, y: 9999, w: 4, h: 5 },
    refreshIntervalSeconds: 300,
  });
}

/* -------------------------------------------------------------------------- */
/*  OVERVIEW (Fundamentals)                                                   */
/*  Normalized shape: single object with snake_case keys                      */
/* -------------------------------------------------------------------------- */

const overviewUrl = (symbol: string) =>
  avUrl({
    function: "OVERVIEW",
    symbol,
  });

export function templateCompanyProfileCard(symbol: string): WidgetConfig {
  return base(`${symbol} — Company Profile`, "card", {
    apiUrl: overviewUrl(symbol),
    fields: [
      "name",
      "asset_type",
      "exchange",
      "sector",
      "industry",
      "market_capitalization",
    ],
    refreshIntervalSeconds: 86400,
  });
}

export function templateValuationMetricsCard(symbol: string): WidgetConfig {
  return base(`${symbol} — Valuation Metrics`, "card", {
    apiUrl: overviewUrl(symbol),
    fields: [
      "pe_ratio",
      "peg_ratio",
      "price_to_sales_ratio_ttm",
      "price_to_book_ratio",
      "ev_to_ebitda",
      "ev_to_revenue",
      "market_capitalization",
    ],
    refreshIntervalSeconds: 86400,
  });
}

export function templateGrowthMetricsCard(symbol: string): WidgetConfig {
  return base(`${symbol} — Growth Metrics`, "card", {
    apiUrl: overviewUrl(symbol),
    fields: [
      "quarterly_earnings_growth_yoy",
      "quarterly_revenue_growth_yoy",
      "revenue_ttm",
      "gross_profit_ttm",
      "eps",
    ],
    refreshIntervalSeconds: 86400,
  });
}

export function templateAnalystRatingsCard(symbol: string): WidgetConfig {
  return base(`${symbol} — Analyst Ratings`, "card", {
    apiUrl: overviewUrl(symbol),
    fields: [
      "analyst_rating_strong_buy",
      "analyst_rating_buy",
      "analyst_rating_hold",
      "analyst_rating_sell",
      "analyst_rating_strong_sell",
      "analyst_target_price",
    ],
    refreshIntervalSeconds: 86400,
  });
}

export function templateFundamentalsTable(symbol: string): WidgetConfig {
  return base(`${symbol} — Fundamentals`, "table", {
    apiUrl: overviewUrl(symbol),
    fields: [
      "symbol",
      "name",
      "sector",
      "industry",
      "market_capitalization",
      "pe_ratio",
      "eps",
      "beta",
      "dividend_yield",
      "52_week_high",
      "52_week_low",
      "50_day_moving_average",
      "200_day_moving_average",
    ],
    tablePageSize: 20,
    refreshIntervalSeconds: 86400,
  });
}

/* -------------------------------------------------------------------------- */
/*  INCOME STATEMENT                                                          */
/*  Normalized shape (we assume):                                             */
/*  [{ annualReports: [...], quarterlyReports: [...] }]                       */
/* -------------------------------------------------------------------------- */

const incomeStatementUrl = (symbol: string) =>
  avUrl({
    function: "INCOME_STATEMENT",
    symbol,
  });

export function templateIncomeRevenueChart(symbol: string): WidgetConfig {
  return base(`${symbol} — Revenue Trend (Annual)`, "chart", {
    apiUrl: incomeStatementUrl(symbol),
    fields: ["annualReports.total_revenue", "annualReports.gross_profit"],
    chartType: "line",
    refreshIntervalSeconds: 86400,
    layout: { x: 0, y: 9999, w: 6, h: 5 },
  });
}

export function templateIncomeProfitabilityChart(symbol: string): WidgetConfig {
  return base(`${symbol} — Profitability Trend`, "chart", {
    apiUrl: incomeStatementUrl(symbol),
    fields: [
      "annualReports.operating_income",
      "annualReports.ebitda",
      "annualReports.net_income",
    ],
    chartType: "area",
    refreshIntervalSeconds: 86400,
    layout: { x: 0, y: 9999, w: 6, h: 5 },
  });
}

export function templateIncomeKpiCard(symbol: string): WidgetConfig {
  return base(`${symbol} — Key Income Metrics`, "card", {
    apiUrl: incomeStatementUrl(symbol),
    fields: [
      "annualReports.0.total_revenue",
      "annualReports.0.gross_profit",
      "annualReports.0.operating_income",
      "annualReports.0.ebitda",
      "annualReports.0.net_income",
    ],
    refreshIntervalSeconds: 86400,
    layout: { x: 0, y: 9999, w: 3, h: 4 },
  });
}

export function templateIncomeStatementTable(symbol: string): WidgetConfig {
  return base(`${symbol} — Income Statement (Annual)`, "table", {
    apiUrl: incomeStatementUrl(symbol),
    fields: [
      "annualReports.fiscal_date_ending",
      "annualReports.total_revenue",
      "annualReports.gross_profit",
      "annualReports.operating_income",
      "annualReports.net_income",
      "annualReports.ebitda",
    ],
    tablePageSize: 10,
    refreshIntervalSeconds: 86400,
    layout: { x: 0, y: 9999, w: 5, h: 6 },
  });
}

export function templateIncomeGrowthCard(symbol: string): WidgetConfig {
  return base(`${symbol} — Revenue & Income YoY Growth`, "card", {
    apiUrl: incomeStatementUrl(symbol),
    fields: [
      "annualReports.0.total_revenue",
      "annualReports.1.total_revenue",
      "annualReports.0.net_income",
      "annualReports.1.net_income",
    ],
    refreshIntervalSeconds: 86400,
    layout: { x: 0, y: 9999, w: 3, h: 4 },
  });
}

/* -------------------------------------------------------------------------- */
/*  BALANCE SHEET                                                             */
/* -------------------------------------------------------------------------- */

const balanceSheetUrl = (symbol: string) =>
  avUrl({
    function: "BALANCE_SHEET",
    symbol,
  });

export function templateBalanceAssetsLiabilitiesChart(
  symbol: string
): WidgetConfig {
  return base(`${symbol} — Assets vs Liabilities (Annual)`, "chart", {
    apiUrl: balanceSheetUrl(symbol),
    fields: [
      "annualReports.total_assets",
      "annualReports.total_liabilities",
      "annualReports.total_shareholder_equity",
    ],
    chartType: "line",
    layout: { x: 0, y: 9999, w: 6, h: 5 },
    refreshIntervalSeconds: 86400,
  });
}

export function templateBalanceDebtCard(symbol: string): WidgetConfig {
  return base(`${symbol} — Debt Overview`, "card", {
    apiUrl: balanceSheetUrl(symbol),
    fields: [
      "annualReports.0.short_term_debt",
      "annualReports.0.long_term_debt",
      "annualReports.0.total_liabilities",
      "annualReports.0.total_shareholder_equity",
    ],
    refreshIntervalSeconds: 86400,
    layout: { x: 0, y: 9999, w: 3, h: 4 },
  });
}

export function templateBalanceLiquidityCard(symbol: string): WidgetConfig {
  return base(`${symbol} — Liquidity Ratios`, "card", {
    apiUrl: balanceSheetUrl(symbol),
    fields: [
      "annualReports.0.total_current_assets",
      "annualReports.0.total_current_liabilities",
      "annualReports.0.inventory",
      "annualReports.0.cash_and_short_term_investments",
    ],
    refreshIntervalSeconds: 86400,
    layout: { x: 0, y: 9999, w: 3, h: 4 },
  });
}

export function templateBalanceEquityChart(symbol: string): WidgetConfig {
  return base(`${symbol} — Shareholder Equity Trend`, "chart", {
    apiUrl: balanceSheetUrl(symbol),
    fields: [
      "annualReports.total_shareholder_equity",
      "annualReports.retained_earnings",
      "annualReports.common_stock",
    ],
    chartType: "area",
    layout: { x: 0, y: 9999, w: 6, h: 5 },
    refreshIntervalSeconds: 86400,
  });
}

export function templateBalanceSheetTable(symbol: string): WidgetConfig {
  return base(`${symbol} — Balance Sheet (Annual)`, "table", {
    apiUrl: balanceSheetUrl(symbol),
    fields: [
      "annualReports.fiscal_date_ending",
      "annualReports.total_assets",
      "annualReports.total_liabilities",
      "annualReports.total_shareholder_equity",
      "annualReports.cash_and_short_term_investments",
      "annualReports.inventory",
      "annualReports.property_plant_equipment",
      "annualReports.goodwill",
    ],
    tablePageSize: 10,
    layout: { x: 0, y: 9999, w: 5, h: 6 },
    refreshIntervalSeconds: 86400,
  });
}

/* -------------------------------------------------------------------------- */
/*  CASH FLOW                                                                 */
/* -------------------------------------------------------------------------- */

const cashFlowUrl = (symbol: string) =>
  avUrl({
    function: "CASH_FLOW",
    symbol,
  });

export function templateCashflowFcfChart(symbol: string): WidgetConfig {
  return base(`${symbol} — Free Cash Flow Trend`, "chart", {
    apiUrl: cashFlowUrl(symbol),
    fields: [
      "annualReports.operating_cashflow",
      "annualReports.capital_expenditures",
      "annualReports.net_income",
    ],
    chartType: "line",
    layout: { x: 0, y: 9999, w: 6, h: 5 },
    refreshIntervalSeconds: 86400,
  });
}

export function templateCashflowComponentsChart(symbol: string): WidgetConfig {
  return base(`${symbol} — Cash Flow Components`, "chart", {
    apiUrl: cashFlowUrl(symbol),
    fields: [
      "annualReports.operating_cashflow",
      "annualReports.cashflow_from_investment",
      "annualReports.cashflow_from_financing",
    ],
    chartType: "area",
    layout: { x: 0, y: 9999, w: 6, h: 5 },
    refreshIntervalSeconds: 86400,
  });
}

export function templateCashflowKpiCard(symbol: string): WidgetConfig {
  return base(`${symbol} — Cash Flow KPIs`, "card", {
    apiUrl: cashFlowUrl(symbol),
    fields: [
      "annualReports.0.operating_cashflow",
      "annualReports.0.capital_expenditures",
      "annualReports.0.dividend_payout",
      "annualReports.0.cashflow_from_financing",
      "annualReports.0.cashflow_from_investment",
    ],
    layout: { x: 0, y: 9999, w: 3, h: 4 },
    refreshIntervalSeconds: 86400,
  });
}

export function templateCashflowTable(symbol: string): WidgetConfig {
  return base(`${symbol} — Cash Flow Statement (Annual)`, "table", {
    apiUrl: cashFlowUrl(symbol),
    fields: [
      "annualReports.fiscal_date_ending",
      "annualReports.operating_cashflow",
      "annualReports.capital_expenditures",
      "annualReports.dividend_payout",
      "annualReports.cashflow_from_financing",
      "annualReports.cashflow_from_investment",
      "annualReports.net_income",
    ],
    tablePageSize: 10,
    layout: { x: 0, y: 9999, w: 5, h: 6 },
    refreshIntervalSeconds: 86400,
  });
}

export function templateCashflowGrowthCard(symbol: string): WidgetConfig {
  return base(`${symbol} — FCF YoY Growth`, "card", {
    apiUrl: cashFlowUrl(symbol),
    fields: [
      "annualReports.0.operating_cashflow",
      "annualReports.0.capital_expenditures",
      "annualReports.1.operating_cashflow",
      "annualReports.1.capital_expenditures",
    ],
    layout: { x: 0, y: 9999, w: 3, h: 4 },
    refreshIntervalSeconds: 86400,
  });
}

/* -------------------------------------------------------------------------- */
/*  Dashboard-level Templates (Option C)                                      */
/* -------------------------------------------------------------------------- */

export const dashboardTemplates = {
  /** Intraday-ish / short-horizon view built only from endpoints we support */
  "day-trader": (symbol = "AAPL"): WidgetConfig[] => {
    const w1 = templateDailyPriceChart(symbol);
    const w2 = templateGlobalQuoteCard(symbol);
    const w3 = templateGlobalQuoteMiniCard("MSFT");
    const w4 = templateGlobalQuoteMiniCard("GOOGL");
    const w5 = templateMarketStatusCard();

    return [
      { ...w1, layout: { x: 0, y: 0, w: 8, h: 8 } },
      { ...w2, layout: { x: 8, y: 0, w: 4, h: 4 } },
      { ...w3, layout: { x: 8, y: 4, w: 4, h: 4 } },
      { ...w4, layout: { x: 0, y: 8, w: 4, h: 4 } },
      { ...w5, layout: { x: 4, y: 8, w: 8, h: 4 } },
    ];
  },

  /** Long-term investor view */
  "long-term-investor": (symbol = "AAPL"): WidgetConfig[] => {
    const price = templateMonthlyPriceChart(symbol);
    const fundamentals = templateFundamentalsTable(symbol);
    const income = templateIncomeRevenueChart(symbol);
    const balance = templateBalanceAssetsLiabilitiesChart(symbol);
    const cash = templateCashflowFcfChart(symbol);

    return [
      { ...price, layout: { x: 0, y: 0, w: 8, h: 8 } },
      { ...fundamentals, layout: { x: 8, y: 0, w: 4, h: 8 } },
      { ...income, layout: { x: 0, y: 8, w: 4, h: 6 } },
      { ...balance, layout: { x: 4, y: 8, w: 4, h: 6 } },
      { ...cash, layout: { x: 8, y: 8, w: 4, h: 6 } },
    ];
  },
};

export type DashboardTemplateName = keyof typeof dashboardTemplates;

/* -------------------------------------------------------------------------- */
/*  Atomic Templates Registry                                                 */
/* -------------------------------------------------------------------------- */

export const DashboardTemplates = {
  // Time series
  templateDailyPriceChart,
  templateDailyCandleChart,
  templateDailyVolumeChart,
  templateDailyPriceSummaryCard,
  templateDailyTable,
  templateWeeklyPriceChart,
  templateWeeklyCandleChart,
  templateWeeklyVolumeChart,
  templateWeeklyPriceSummaryCard,
  templateWeeklyTable,
  templateMonthlyPriceChart,
  templateMonthlyCandleChart,
  templateMonthlyVolumeChart,
  templateMonthlyPriceSummaryCard,
  templateMonthlyTable,

  // Global quote
  templateGlobalQuoteCard,
  templateGlobalQuoteTable,
  templateGlobalQuoteMiniCard,

  // Market status
  templateMarketStatusTable,
  templateMarketStatusCard,
  templateMarketOverview,

  // Overview / fundamentals
  templateCompanyProfileCard,
  templateValuationMetricsCard,
  templateGrowthMetricsCard,
  templateAnalystRatingsCard,
  templateFundamentalsTable,

  // Income statement
  templateIncomeRevenueChart,
  templateIncomeProfitabilityChart,
  templateIncomeKpiCard,
  templateIncomeStatementTable,
  templateIncomeGrowthCard,

  // Balance sheet
  templateBalanceAssetsLiabilitiesChart,
  templateBalanceDebtCard,
  templateBalanceLiquidityCard,
  templateBalanceEquityChart,
  templateBalanceSheetTable,

  // Cash flow
  templateCashflowFcfChart,
  templateCashflowComponentsChart,
  templateCashflowKpiCard,
  templateCashflowTable,
  templateCashflowGrowthCard,
};

export type TemplateName = keyof typeof dashboardTemplates;