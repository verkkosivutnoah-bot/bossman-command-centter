export type AgentId =
  | "email-lead"
  | "competitor-research"
  | "marketing-campaign"
  | "ad-design"
  | "receptionist-builder";

export type RunStatus = "queued" | "running" | "succeeded" | "failed";

export interface AgentDefinition {
  id: AgentId;
  name: string;
  shortName: string;
  description: string;
  systemPrompt: string;
  inputLabel: string;
  inputPlaceholder: string;
  defaultInput: string;
  emoji: string;
  accent: string;
}

export interface AgentRun {
  id: number;
  agent_id: AgentId;
  status: RunStatus;
  input: string;
  output: string | null;
  error: string | null;
  triggered_by: "user" | "orchestrator";
  started_at: string;
  finished_at: string | null;
  duration_ms: number | null;
}

export interface ChatMessage {
  id: number;
  role: "user" | "assistant" | "tool";
  content: string;
  tool_name?: string | null;
  tool_args?: string | null;
  created_at: string;
}
