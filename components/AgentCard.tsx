"use client";

import { useState } from "react";
import { Play, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { cn, timeAgo } from "@/lib/utils";
import type { AgentDefinition } from "@/lib/agents/types";
import type { AgentRun } from "@/lib/agents/types";

interface Props {
  agent: AgentDefinition;
  recentRuns: AgentRun[];
  onRunComplete?: () => void;
}

export function AgentCard({ agent, recentRuns, onRunComplete }: Props) {
  const [input, setInput] = useState(agent.defaultInput);
  const [expanded, setExpanded] = useState(false);
  const [running, setRunning] = useState(false);
  const [latestOutput, setLatestOutput] = useState<string | null>(
    recentRuns.find((r) => r.agent_id === agent.id)?.output ?? null
  );
  const [error, setError] = useState<string | null>(null);

  const lastRun = recentRuns[0];

  async function handleRun() {
    if (!input.trim() || running) return;
    setRunning(true);
    setError(null);
    try {
      const res = await fetch(`/api/agents/${agent.id}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Run failed");
      }
      setLatestOutput(data.output);
      setExpanded(true);
      onRunComplete?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Run failed");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div
      className="glass p-4 flex flex-col gap-3 transition-shadow hover:shadow-lg"
      style={{
        boxShadow: running
          ? `0 0 0 1px ${agent.accent}40, 0 0 24px ${agent.accent}20`
          : undefined
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
            style={{ background: `${agent.accent}1A`, color: agent.accent }}
          >
            {agent.emoji}
          </div>
          <div>
            <h3 className="font-semibold leading-tight">{agent.name}</h3>
            <p className="text-xs text-muted mt-0.5">
              {lastRun
                ? `Last run ${timeAgo(lastRun.started_at)} · ${lastRun.status}`
                : "Never run"}
            </p>
          </div>
        </div>
        <span
          className={cn(
            "text-[10px] uppercase tracking-wider px-2 py-1 rounded-md font-medium",
            running
              ? "bg-warn/15 text-warn animate-pulse-soft"
              : "bg-panel2 text-muted"
          )}
        >
          {running ? "Running" : "Idle"}
        </span>
      </div>

      <p className="text-sm text-muted leading-relaxed">{agent.description}</p>

      <label className="text-[11px] uppercase tracking-wider text-muted font-medium">
        {agent.inputLabel}
      </label>
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        rows={2}
        placeholder={agent.inputPlaceholder}
        className="w-full bg-panel2 border border-border rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-accent/60 focus:border-accent/60"
      />

      <div className="flex items-center gap-2">
        <button
          onClick={handleRun}
          disabled={running || !input.trim()}
          className={cn(
            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all",
            "bg-gradient-to-r from-accent to-accent2 text-white shadow-md shadow-accent/20",
            "hover:shadow-lg hover:shadow-accent/30 disabled:opacity-50 disabled:cursor-not-allowed"
          )}
        >
          {running ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Play className="w-4 h-4" />
          )}
          {running ? "Working..." : "Run"}
        </button>
        {(latestOutput || error) && (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="ml-auto text-xs text-muted hover:text-text flex items-center gap-1"
          >
            {expanded ? (
              <>
                Collapse <ChevronUp className="w-3 h-3" />
              </>
            ) : (
              <>
                View output <ChevronDown className="w-3 h-3" />
              </>
            )}
          </button>
        )}
      </div>

      {error && (
        <div className="text-xs text-err bg-err/10 border border-err/30 rounded-md px-3 py-2">
          {error}
        </div>
      )}

      {expanded && latestOutput && (
        <div className="border-t border-border pt-3 mt-1">
          <div className="text-[11px] uppercase tracking-wider text-muted mb-2">
            Latest output
          </div>
          <div className="prose-output text-sm text-text/90 max-h-[260px] overflow-auto bg-panel2/60 rounded-md p-3 border border-border">
            {latestOutput}
          </div>
        </div>
      )}
    </div>
  );
}
