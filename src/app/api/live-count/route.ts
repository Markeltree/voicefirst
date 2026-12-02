import { NextResponse } from "next/server";
import { getLiveCalls } from "@/lib/api";

/** Live call count for the sidebar. The sidebar polls this, so the layout stays static. */
export async function GET() {
  const calls = await getLiveCalls();
  return NextResponse.json(
    { count: calls.length },
    { headers: { "Cache-Control": "no-store" } },
  );
}
