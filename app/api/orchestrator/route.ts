import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import type { ChatCompletionMessageParam } from "groq-sdk/resources/chat/completions";
import { getGroq, GROQ_MODEL } from "@/lib/groq";
import { AGENTS, ORCHESTRATOR_SYSTEM_PROMPT, AGENT_BY_ID } from "@/lib/agents/registry";
import { runAgent } from "@/lib/agents/runner";
import { appendMessage, listMessages } from "@/lib/db";
import type { AgentId } from "@/lib/agents/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({
  message: z.string().min(1).max(8000)
});

const tools = [
  {
    type: "function" as const,
    function: {
      name: "dispatch_agent",
      description:
        "Run one of the specialist worker agents. Returns the agent's output. Use this when the user's request needs work that a specialist can do better than you.",
      parameters: {
        type: "object",
        properties: {
          agent_id: {
            type: "string",
            enum: AGENTS.map((a) => a.id),
            description: "Which specialist agent to run"
          },
          input: {
            type: "string",
            description: "The brief to send to the specialist agent. Be specific."
          }
        },
        required: ["agent_id", "input"]
      }
    }
  }
];

export async function POST(req: NextRequest) {
  let body;
  try {
    body = Body.parse(await req.json());
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid body" },
      { status: 400 }
    );
  }

  appendMessage({ role: "user", content: body.message });
  const history = listMessages(40);

  const messages: ChatCompletionMessageParam[] = [
    { role: "system", content: ORCHESTRATOR_SYSTEM_PROMPT },
    ...history.map((m) => {
      if (m.role === "tool") {
        return {
          role: "tool" as const,
          content: m.content,
          tool_call_id: m.tool_args ?? "tc"
        };
      }
      return { role: m.role as "user" | "assistant", content: m.content };
    })
  ];

  const groq = getGroq();
  const dispatchedAgents: { agent: string; runId: number }[] = [];

  let finalAssistant = "";

  for (let step = 0; step < 4; step++) {
    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      temperature: 0.4,
      messages,
      tools,
      tool_choice: "auto"
    });
    const choice = completion.choices[0];
    const msg = choice?.message;
    if (!msg) break;

    const toolCalls = msg.tool_calls;
    if (toolCalls && toolCalls.length > 0) {
      messages.push({
        role: "assistant",
        content: msg.content ?? "",
        tool_calls: toolCalls
      } as ChatCompletionMessageParam);

      for (const call of toolCalls) {
        if (call.function?.name !== "dispatch_agent") continue;
        let parsed: { agent_id?: string; input?: string } = {};
        try {
          parsed = JSON.parse(call.function.arguments || "{}");
        } catch {
          parsed = {};
        }
        const agentId = parsed.agent_id as AgentId | undefined;
        const input = parsed.input ?? "";
        if (!agentId || !AGENT_BY_ID[agentId] || !input) {
          messages.push({
            role: "tool",
            content: "Invalid dispatch_agent arguments.",
            tool_call_id: call.id
          });
          continue;
        }
        try {
          const result = await runAgent({
            agentId,
            input,
            triggeredBy: "orchestrator"
          });
          dispatchedAgents.push({ agent: agentId, runId: result.runId });
          appendMessage({
            role: "tool",
            content: result.output,
            tool_name: agentId,
            tool_args: String(call.id)
          });
          messages.push({
            role: "tool",
            content: result.output,
            tool_call_id: call.id
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : "Agent failed";
          messages.push({
            role: "tool",
            content: `ERROR: ${message}`,
            tool_call_id: call.id
          });
        }
      }
      continue;
    }

    finalAssistant = msg.content ?? "";
    break;
  }

  if (!finalAssistant) {
    finalAssistant = "(No response generated.)";
  }

  appendMessage({ role: "assistant", content: finalAssistant });

  return NextResponse.json({
    reply: finalAssistant,
    dispatched: dispatchedAgents
  });
}
