"use client";

import { Bot, User, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { cn, timeAgo } from "@/lib/utils";
import { AGENT_BY_ID } from "@/lib/agents/registry";
import type { AgentRun } from "@/lib/agents/types";

export function ActivityFeed({ runs }: { runs: AgentRun[] }) {
  return (
    <div className="glass p-4 flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold">Activity</h2>
        <span className="text-[11px] text-muted">{runs.length} runs</span>
      </div>
      <div className="flex-1 overflow-auto -mx-2 px-2 space-y-2">
        {runs.length === 0 && (
          <div className="text-sm text-muted text-center py-8">
            No agent runs yet. Press Run on an agent or ask the Bossman.
          </div>
        )}
        {runs.map((run) => {
          const def = AGENT_BY_ID[run.agent_id];
          if (!def) return null;
          return (
            <div
              key={run.id}
              className="border border-border bg-panel2/40 rounded-lg p-3 hover:border-accent/40 transition-colors"
            >
              <div className="flex items-start gap-2">
                <div
                  className="w-7 h-7 rounded-md flex items-center justify-center text-sm shrink-0"
                  style={{
                    background: `${def.accent}1A`,
                    color: def.accent
                  }}
                >
                  {def.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium truncate">
                      {def.shortName}
                    </span>
                    <StatusIcon status={run.status} />
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <TriggerBadge by={run.triggered_by} />
                    <span className="text-[11px] text-muted">
                      {timeAgo(run.started_at)}
                      {run.duration_ms != null
                        ? ` · ${(run.duration_ms / 1000).toFixed(1)}s`
                        : ""}
                    </span>
                  </div>
                  <div className="text-xs text-muted mt-1 line-clamp-2">
                    {run.input}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatusIcon({ status }: { status: AgentRun["status"] }) {
  if (status === "succeeded")
    return <CheckCircle2 className="w-4 h-4 text-ok" />;
  if (status === "failed") return <XCircle className="w-4 h-4 text-err" />;
  return <Loader2 className="w-4 h-4 text-warn animate-spin" />;
}

function TriggerBadge({ by }: { by: AgentRun["triggered_by"] }) {
  const isOrchestrator = by === "orchestrator";
  return (
    <span
      className={cn(
        "text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded font-medium flex items-center gap-1",
        isOrchestrator
          ? "bg-accent/15 text-accent"
          : "bg-panel2 text-muted border border-border"
      )}
    >
      {isOrchestrator ? (
        <Bot className="w-2.5 h-2.5" />
      ) : (
        <User className="w-2.5 h-2.5" />
      )}
      {isOrchestrator ? "Bossman" : "You"}
    </span>
  );
}
