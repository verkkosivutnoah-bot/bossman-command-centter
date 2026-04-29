import { Header } from "@/components/Header";
import { Dashboard } from "@/components/Dashboard";
import { listRuns, listMessages } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function Page() {
  const runs = listRuns(50);
  const messages = listMessages(200);
  const envOk = Boolean(process.env.GROQ_API_KEY);
  return (
    <>
      <Header envOk={envOk} />
      <main>
        <Dashboard initialRuns={runs} initialMessages={messages} />
      </main>
    </>
  );
}
