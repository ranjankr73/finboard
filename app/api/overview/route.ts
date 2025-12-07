// /api/overview/route.ts
import { NextRequest, NextResponse } from "next/server";
import { alphaFetch } from "@/lib/server/alphaClient";

export async function GET(req: NextRequest) {
  const symbol = req.nextUrl.searchParams.get("symbol");
  const result = await alphaFetch({
    function: "OVERVIEW",
    symbol: symbol ?? ""
  });

  return NextResponse.json(result);
}
