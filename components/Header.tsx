import { Activity } from "lucide-react";

export function Header({ envOk }: { envOk: boolean }) {
  return (
    <header className="border-b border-border/80 bg-panel/40 backdrop-blur sticky top-0 z-20">
      <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent to-accent2 flex items-center justify-center font-bold text-white shadow-lg shadow-accent/20">
            S
          </div>
          <div>
            <div className="text-sm tracking-wider text-muted uppercase">Selora</div>
            <h1 className="text-lg font-semibold leading-tight">
              Bossman Command Center
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <Activity
            className={envOk ? "text-ok w-4 h-4" : "text-err w-4 h-4"}
            strokeWidth={2.5}
          />
          <span className={envOk ? "text-ok" : "text-err"}>
            {envOk ? "Groq connected" : "Set GROQ_API_KEY in .env.local"}
          </span>
        </div>
      </div>
    </header>
  );
}
