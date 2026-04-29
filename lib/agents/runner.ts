import { getGroq, GROQ_MODEL } from "../groq";
import { AGENT_BY_ID } from "./registry";
import { createRun, finishRun } from "../db";
import type { AgentId } from "./types";

export interface RunResult {
  runId: number;
  output: string;
  durationMs: number;
}

export async function runAgent(args: {
  agentId: AgentId;
  input: string;
  triggeredBy?: "user" | "orchestrator";
}): Promise<RunResult> {
  const def = AGENT_BY_ID[args.agentId];
  if (!def) throw new Error(`Unknown agent: ${args.agentId}`);

  const runId = createRun({
    agent_id: args.agentId,
    input: args.input,
    triggered_by: args.triggeredBy ?? "user"
  });
  const started = Date.now();

  try {
    const groq = getGroq();
    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      temperature: 0.5,
      messages: [
        { role: "system", content: def.systemPrompt },
        { role: "user", content: args.input }
      ]
    });
    const output = completion.choices[0]?.message?.content ?? "";
    const durationMs = Date.now() - started;
    finishRun({ id: runId, status: "succeeded", output, duration_ms: durationMs });
    return { runId, output, durationMs };
  } catch (err) {
    const durationMs = Date.now() - started;
    const message = err instanceof Error ? err.message : String(err);
    finishRun({ id: runId, status: "failed", error: message, duration_ms: durationMs });
    throw err;
  }
}
