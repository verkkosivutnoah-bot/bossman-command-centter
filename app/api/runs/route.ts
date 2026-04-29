import { NextResponse } from "next/server";
import { listRuns } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const runs = listRuns(50);
  return NextResponse.json({ runs });
}
