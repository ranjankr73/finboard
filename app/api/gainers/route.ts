// /api/gainers/route.ts
import { NextResponse } from "next/server";

// Alpha Vantage doesn't provide a public TOP_GAINERS_LOSERS endpoint.
// Return a small mock dataset as a fallback. Replace this with a
// proper provider integration for production (IEX/Finnhub/FinancialModelingPrep etc.).
export async function GET() {
  const mock = [
    { ticker: "AAPL", price: 185.23, changeAmount: 1.23, changePercentage: 0.67, volume: 12345678 },
    { ticker: "MSFT", price: 412.12, changeAmount: 3.45, changePercentage: 0.84, volume: 9876543 },
    { ticker: "NVDA", price: 735.5, changeAmount: 12.34, changePercentage: 1.70, volume: 5566778 },
    { ticker: "TSLA", price: 227.9, changeAmount: 4.12, changePercentage: 1.84, volume: 2233445 },
    { ticker: "AMZN", price: 143.11, changeAmount: 2.01, changePercentage: 1.42, volume: 3344556 },
    { ticker: "NFLX", price: 529.4, changeAmount: 6.78, changePercentage: 1.30, volume: 1122334 }
  ];

  return NextResponse.json({ data: mock, source: "mock", note: "TOP_GAINERS_LOSERS not available via AlphaVantage; using mock data" });
}
