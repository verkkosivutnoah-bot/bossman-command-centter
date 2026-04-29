import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { runAgent } from "@/lib/agents/runner";
import { AGENT_BY_ID } from "@/lib/agents/registry";
import type { AgentId } from "@/lib/agents/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({
  input: z.string().min(1).max(8000)
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const def = AGENT_BY_ID[params.id];
  if (!def) {
    return NextResponse.json({ error: `Unknown agent: ${params.id}` }, { status: 404 });
  }
  let body;
  try {
    body = Body.parse(await req.json());
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid body" },
      { status: 400 }
    );
  }
  try {
    const result = await runAgent({
      agentId: def.id as AgentId,
      input: body.input,
      triggeredBy: "user"
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Run failed" },
      { status: 500 }
    );
  }
}
