"use client";

import { useCallback, useEffect, useState } from "react";
import { AgentCard } from "./AgentCard";
import { ActivityFeed } from "./ActivityFeed";
import { OrchestratorChat } from "./OrchestratorChat";
import { AGENTS } from "@/lib/agents/registry";
import type { AgentRun, ChatMessage } from "@/lib/agents/types";

interface Props {
  initialRuns: AgentRun[];
  initialMessages: ChatMessage[];
}

export function Dashboard({ initialRuns, initialMessages }: Props) {
  const [runs, setRuns] = useState<AgentRun[]>(initialRuns);

  const refreshRuns = useCallback(async () => {
    const res = await fetch("/api/runs");
    if (!res.ok) return;
    const data = await res.json();
    setRuns(data.runs);
  }, []);

  useEffect(() => {
    const id = setInterval(refreshRuns, 5000);
    return () => clearInterval(id);
  }, [refreshRuns]);

  return (
    <div className="max-w-[1600px] mx-auto px-6 py-6">
      <div className="grid grid-cols-12 gap-5">
        <section className="col-span-12 xl:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm uppercase tracking-wider text-muted font-medium">
              Specialist Agents
            </h2>
            <span className="text-xs text-muted">{AGENTS.length} agents</span>
          </div>
          <div className="space-y-3">
            {AGENTS.map((agent) => {
              const recentRuns = runs.filter((r) => r.agent_id === agent.id);
              return (
                <AgentCard
                  key={agent.id}
                  agent={agent}
                  recentRuns={recentRuns}
                  onRunComplete={refreshRuns}
                />
              );
            })}
          </div>
        </section>

        <section className="col-span-12 xl:col-span-4 min-h-[600px] xl:h-[calc(100vh-120px)] xl:sticky xl:top-[80px]">
          <OrchestratorChat
            initialMessages={initialMessages}
            onAgentDispatched={refreshRuns}
          />
        </section>

        <section className="col-span-12 xl:col-span-3 min-h-[400px] xl:h-[calc(100vh-120px)] xl:sticky xl:top-[80px]">
          <ActivityFeed runs={runs} />
        </section>
      </div>
    </div>
  );
}
