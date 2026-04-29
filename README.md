# Bossman Command Center

Agent operations dashboard for **Selora** — AI receptionists for SMBs.

A workstation where five specialist AI agents work for you on demand, coordinated by a leading orchestrator agent (the **Bossman**) that dispatches them, summarizes their output, and suggests next moves.

---

## What's inside

### Specialist agents

| Agent                          | Job                                                                |
|--------------------------------|--------------------------------------------------------------------|
| **Email Lead Configurator**    | Cold outreach drafts for prospects, with subject/CTA variants.     |
| **Competitor Research**        | Competitor snapshots, pricing, gaps, and Selora's wedge.           |
| **Marketing Campaign**         | One-page campaign plans: audience, channels, calendar, KPIs.       |
| **Ad Design & Builder**        | Hooks, concepts, platform specs, A/B test plans.                   |
| **AI Receptionist Builder**    | Deployable receptionist specs: greeting, FAQ, booking, escalation. |

### The Bossman (orchestrator)

A chat-based assistant that:

- Takes natural-language commands.
- Decides which specialist(s) to dispatch.
- Calls them via tool use.
- Summarizes their output and ends every response with a **Next moves** block — concrete suggestions on what to do next.

---

## Stack

- **Next.js 14** (App Router) + TypeScript + Tailwind
- **Groq SDK** with `llama-3.3-70b-versatile` (configurable)
- **better-sqlite3** for run history and chat memory
- **lucide-react** for icons

---

## Setup

```bash
# 1. Install deps
npm install

# 2. Add your Groq API key
cp .env.example .env.local
# edit .env.local and paste your key from https://console.groq.com/keys

# 3. Run the dashboard
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Switching to Anthropic later

The orchestrator currently uses Groq for speed and cost. To swap to Anthropic Claude:

1. `npm install @anthropic-ai/sdk`
2. Replace `lib/groq.ts` with an Anthropic client.
3. Adjust the orchestrator and runner to use Claude's tool-use schema (similar shape).

---

## File structure

```
.
├── app/
│   ├── api/
│   │   ├── agents/[id]/run/   POST  → run a single specialist agent
│   │   ├── orchestrator/      POST  → chat with the Bossman (with tool use)
│   │   ├── runs/              GET   → list recent runs
│   │   ├── runs/[id]/         GET   → single run
│   │   └── messages/          GET/DELETE → chat history
│   ├── layout.tsx
│   ├── page.tsx               → dashboard entry
│   └── globals.css
├── components/
│   ├── Header.tsx
│   ├── Dashboard.tsx
│   ├── AgentCard.tsx
│   ├── ActivityFeed.tsx
│   └── OrchestratorChat.tsx
├── lib/
│   ├── agents/
│   │   ├── types.ts
│   │   ├── registry.ts        → agent definitions + system prompts
│   │   └── runner.ts          → executes a single agent, persists run
│   ├── db.ts                  → SQLite layer
│   ├── groq.ts                → Groq client
│   └── utils.ts
└── data/                      → SQLite db lives here (gitignored)
```

---

## Roadmap

This is the **skeleton**. Each agent is intentionally simple — single Groq call, no tools of its own — so you can iterate on each one independently.

Likely next steps per agent:
- **Email Lead** — connect to a CRM or SerpAPI for prospect enrichment.
- **Competitor Research** — wire a web search tool (Tavily, Exa) and structured output.
- **Marketing Campaign** — multi-step planning loop, save campaigns to disk.
- **Ad Design** — connect to image generation (banana/nano) for visuals.
- **Receptionist Builder** — auto-deploy spec to a Retell or VAPI agent.

Likely orchestrator upgrades:
- Streaming responses (SSE).
- Persistent memory of Selora's customers, deals, and recent runs.
- Auto-suggestions in the right rail based on activity patterns.

---

## Notes

- The dashboard polls the runs endpoint every 5 seconds for live activity updates.
- Chat history is persisted in `data/command-center.db`. Delete the file to reset.
- `data/` is gitignored — local only.
