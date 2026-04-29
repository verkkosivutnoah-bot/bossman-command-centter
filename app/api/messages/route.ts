import { NextResponse } from "next/server";
import { listMessages, clearChat } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ messages: listMessages(200) });
}

export async function DELETE() {
  clearChat();
  return NextResponse.json({ ok: true });
}
