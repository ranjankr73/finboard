// /api/av/route.ts
import { NextRequest, NextResponse } from "next/server";
import { alphaFetch } from "@/lib/server/alphaClient";

export async function GET(req: NextRequest) {
  try {
    const params = Object.fromEntries(req.nextUrl.searchParams.entries());
    const result = await alphaFetch(params);

    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
