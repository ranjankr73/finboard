// /api/stock/route.ts
import { NextRequest, NextResponse } from "next/server";
import { alphaFetch } from "@/lib/server/alphaClient";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const symbol = sp.get("symbol") || "IBM";
  const range = sp.get("range") || "intraday";

  const funcMap: any = {
    intraday: "TIME_SERIES_INTRADAY",
    daily: "TIME_SERIES_DAILY",
    weekly: "TIME_SERIES_WEEKLY",
    monthly: "TIME_SERIES_MONTHLY"
  };

  const fn = funcMap[range] || "TIME_SERIES_DAILY";

  // Build params object and include interval for intraday requests
  const params: Record<string, string> = { function: fn, symbol };
  if (range === "intraday") {
    const interval = sp.get("interval") || "5min";
    params.interval = interval;
  }

  const result = await alphaFetch(params);

  return NextResponse.json(result);
}
