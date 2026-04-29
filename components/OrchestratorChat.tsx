"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Loader2, Sparkles, Trash2, Bot, User as UserIcon, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";
import { AGENT_BY_ID } from "@/lib/agents/registry";
import type { ChatMessage } from "@/lib/agents/types";

interface Props {
  initialMessages: ChatMessage[];
  onAgentDispatched?: () => void;
}

const SUGGESTIONS = [
  "Give me 3 cold emails for Helsinki dental clinics this week",
  "Run competitor research on Goodcall and tell me where Selora wins",
  "Plan a 4-week LinkedIn campaign aimed at SMB owners in Finland",
  "Build me a receptionist spec for a Tampere physiotherapy clinic",
  "Coordinate a launch: research a competitor, then design ads against their weakness"
];

export function OrchestratorChat({ initialMessages, onAgentDispatched }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth"
    });
  }, [messages, sending]);

  async function send(content?: string) {
    const text = (content ?? input).trim();
    if (!text || sending) return;
    setSending(true);
    setInput("");
    const optimisticUser: ChatMessage = {
      id: Date.now(),
      role: "user",
      content: text,
      created_at: new Date().toISOString()
    };
    setMessages((prev) => [...prev, optimisticUser]);
    try {
      const res = await fetch("/api/orchestrator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Orchestrator failed");
      const refreshed = await fetch("/api/messages").then((r) => r.json());
      setMessages(refreshed.messages);
      if (data.dispatched?.length) onAgentDispatched?.();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed";
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: `**Error:** ${message}`,
          created_at: new Date().toISOString()
        }
      ]);
    } finally {
      setSending(false);
    }
  }

  async function clearChat() {
    if (!confirm("Clear chat history?")) return;
    await fetch("/api/messages", { method: "DELETE" });
    setMessages([]);
  }

  return (
    <div className="glass flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent2 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="font-semibold leading-tight">The Bossman</h2>
            <p className="text-[11px] text-muted leading-tight">
              Lead orchestrator · controls all agents
            </p>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            onClick={clearChat}
            className="text-xs text-muted hover:text-err flex items-center gap-1"
          >
            <Trash2 className="w-3 h-3" />
            Clear
          </button>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-auto px-4 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="space-y-3">
            <p className="text-sm text-muted">
              Tell the Bossman what to do. He coordinates the team.
            </p>
            <div className="grid gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="text-left text-sm bg-panel2/60 hover:bg-panel2 border border-border rounded-lg px-3 py-2 transition-colors hover:border-accent/40"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
        {sending && (
          <div className="flex items-center gap-2 text-xs text-muted">
            <Loader2 className="w-3 h-3 animate-spin" />
            Bossman thinking…
          </div>
        )}
      </div>

      <div className="border-t border-border p-3">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Tell the Bossman what to do…  (Enter to send, Shift+Enter for newline)"
            rows={2}
            className="flex-1 bg-panel2 border border-border rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-accent/60 focus:border-accent/60"
          />
          <button
            onClick={() => send()}
            disabled={sending || !input.trim()}
            className={cn(
              "px-4 rounded-lg flex items-center gap-2 self-stretch",
              "bg-gradient-to-r from-accent to-accent2 text-white font-medium text-sm",
              "shadow-md shadow-accent/20 hover:shadow-lg hover:shadow-accent/30",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            {sending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.role === "tool") {
    const def = message.tool_name ? AGENT_BY_ID[message.tool_name] : null;
    return (
      <div className="border border-border bg-panel2/30 rounded-lg p-3">
        <div className="flex items-center gap-2 text-xs text-muted mb-2">
          <Wrench className="w-3 h-3" />
          <span>Dispatched: {def?.name || message.tool_name}</span>
        </div>
        <div className="prose-output text-sm text-text/80 max-h-[260px] overflow-auto">
          {message.content}
        </div>
      </div>
    );
  }
  const isUser = message.role === "user";
  return (
    <div className={cn("flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}>
      <div
        className={cn(
          "w-7 h-7 rounded-md flex items-center justify-center shrink-0",
          isUser ? "bg-panel2 text-muted" : "bg-gradient-to-br from-accent to-accent2 text-white"
        )}
      >
        {isUser ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>
      <div
        className={cn(
          "rounded-lg px-3 py-2 max-w-[85%]",
          isUser
            ? "bg-accent/10 border border-accent/30 text-text"
            : "bg-panel2/60 border border-border"
        )}
      >
        <div className="prose-output text-sm">{message.content}</div>
      </div>
    </div>
  );
}
