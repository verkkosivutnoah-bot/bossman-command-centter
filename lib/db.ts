import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import type { AgentRun, ChatMessage, AgentId, RunStatus } from "./agents/types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "command-center.db");

let cached: Database.Database | null = null;

export function getDb(): Database.Database {
  if (cached) return cached;
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS agent_runs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      agent_id TEXT NOT NULL,
      status TEXT NOT NULL,
      input TEXT NOT NULL,
      output TEXT,
      error TEXT,
      triggered_by TEXT NOT NULL DEFAULT 'user',
      started_at TEXT NOT NULL DEFAULT (datetime('now')),
      finished_at TEXT,
      duration_ms INTEGER
    );
    CREATE INDEX IF NOT EXISTS idx_runs_agent ON agent_runs(agent_id);
    CREATE INDEX IF NOT EXISTS idx_runs_started ON agent_runs(started_at DESC);

    CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      tool_name TEXT,
      tool_args TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_chat_created ON chat_messages(created_at);
  `);
  cached = db;
  return db;
}

export function createRun(args: {
  agent_id: AgentId;
  input: string;
  triggered_by?: "user" | "orchestrator";
}): number {
  const stmt = getDb().prepare(
    `INSERT INTO agent_runs (agent_id, status, input, triggered_by) VALUES (?, 'running', ?, ?)`
  );
  const info = stmt.run(args.agent_id, args.input, args.triggered_by ?? "user");
  return Number(info.lastInsertRowid);
}

export function finishRun(args: {
  id: number;
  status: RunStatus;
  output?: string | null;
  error?: string | null;
  duration_ms: number;
}) {
  getDb()
    .prepare(
      `UPDATE agent_runs
       SET status = ?, output = ?, error = ?, finished_at = datetime('now'), duration_ms = ?
       WHERE id = ?`
    )
    .run(args.status, args.output ?? null, args.error ?? null, args.duration_ms, args.id);
}

export function listRuns(limit = 50): AgentRun[] {
  return getDb()
    .prepare(`SELECT * FROM agent_runs ORDER BY id DESC LIMIT ?`)
    .all(limit) as AgentRun[];
}

export function getRun(id: number): AgentRun | undefined {
  return getDb().prepare(`SELECT * FROM agent_runs WHERE id = ?`).get(id) as
    | AgentRun
    | undefined;
}

export function listRunsByAgent(agent_id: AgentId, limit = 5): AgentRun[] {
  return getDb()
    .prepare(`SELECT * FROM agent_runs WHERE agent_id = ? ORDER BY id DESC LIMIT ?`)
    .all(agent_id, limit) as AgentRun[];
}

export function appendMessage(args: {
  role: "user" | "assistant" | "tool";
  content: string;
  tool_name?: string | null;
  tool_args?: string | null;
}): number {
  const info = getDb()
    .prepare(
      `INSERT INTO chat_messages (role, content, tool_name, tool_args) VALUES (?, ?, ?, ?)`
    )
    .run(args.role, args.content, args.tool_name ?? null, args.tool_args ?? null);
  return Number(info.lastInsertRowid);
}

export function listMessages(limit = 100): ChatMessage[] {
  const rows = getDb()
    .prepare(`SELECT * FROM chat_messages ORDER BY id DESC LIMIT ?`)
    .all(limit) as ChatMessage[];
  return rows.reverse();
}

export function clearChat() {
  getDb().exec(`DELETE FROM chat_messages`);
}
