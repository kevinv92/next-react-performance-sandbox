import Link from "next/link";
import { ScenarioLayout } from "@/components/scenario/ScenarioLayout";

async function fakeFetch<T>(data: T, ms: number): Promise<T> {
  await new Promise((r) => setTimeout(r, ms));
  return data;
}

async function getUser() {
  return fakeFetch({ name: "Kevin Arnold", role: "Admin" }, 400);
}
async function getPosts() {
  return fakeFetch([
    { id: 1, title: "Understanding React Fiber" },
    { id: 2, title: "Next.js 15 Server Components" },
  ], 600);
}
async function getComments() {
  return fakeFetch([
    { id: 1, text: "Great post!" },
    { id: 2, text: "Very helpful." },
  ], 300);
}

export default async function DataFetchingBad() {
  // eslint-disable-next-line react-hooks/purity -- async Server Component, not a React render; runs once per request on the server
  const t0 = Date.now();

  // Sequential: each await blocks the next
  const user = await getUser();     // 400ms
  const posts = await getPosts();   // +600ms
  const comments = await getComments(); // +300ms

  // eslint-disable-next-line react-hooks/purity -- async Server Component
  const totalMs = Date.now() - t0;  // ~1300ms

  return (
    <ScenarioLayout
      title="Data Fetching Waterfalls"
      variant="bad"
      slug="data-fetching"
      why={{
        headline:
          "Three sequential awaits: each fetch starts only after the previous finishes. Total TTFB = sum of all delays.",
        points: [
          "await getUser() blocks for 400ms before getPosts() even starts",
          "await getPosts() blocks for 600ms before getComments() even starts",
          "Total: 400 + 600 + 300 = 1300ms. User waits for the slowest chain, not the slowest request",
          "In a real app with 10 independent queries, this stacks to seconds of server delay",
        ],
        note: "Reload and watch TTFB in the Network tab. The page HTML takes ~1300ms to arrive.",
      }}
      guides={[
        {
          tool: "chrome-network",
          steps: [
            "DevTools → Network → disable cache → reload this page",
            "Click the document request at the top of the waterfall",
            "Timing tab → look at 'Waiting (TTFB)' — it will be ~1300ms",
            "Compare with the good version: TTFB drops to ~600ms",
          ],
          lookFor: {
            bad: "TTFB ~1300ms. The page HTML takes over a second to arrive from the server.",
            good: "TTFB ~600ms. The server returns HTML twice as fast.",
          },
        },
        {
          tool: "node-inspector",
          steps: [
            "Start the server: NODE_OPTIONS='--inspect' pnpm --filter @perf-sandbox/hub dev",
            "Open chrome://inspect → click 'inspect' on the Node process",
            "Profiler tab → ● Start → reload this page → ■ Stop",
            "In the CPU profile, look for three sequential setTimeout chains",
            "Each one starts only after the previous resolves",
          ],
          lookFor: {
            bad: "Three sequential promise chains in the CPU profile — each starts after the previous timer fires.",
            good: "All three timers start simultaneously. Profile shows them overlapping.",
          },
        },
      ]}
      metrics={
        <div className="flex flex-wrap gap-6 text-sm">
          <div className="flex flex-col gap-0.5">
            <p className="text-xs text-gray-500">Server total time</p>
            <p className="text-2xl font-mono font-bold text-red-400">{totalMs}ms</p>
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-xs text-gray-500">Optimal (parallel) would be</p>
            <p className="text-2xl font-mono font-bold text-gray-500">~600ms</p>
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-xs text-gray-500">Wasted time</p>
            <p className="text-2xl font-mono font-bold text-red-400">~{totalMs - 600}ms</p>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="text-xs text-gray-500">
          All data below was fetched sequentially on the server before this HTML was sent.
          Reload to re-time.
        </p>

        <div className="rounded-lg border border-gray-700 bg-gray-800 p-4">
          <p className="text-xs text-gray-500 mb-1">User (400ms)</p>
          <p className="font-semibold text-white">{user.name}</p>
          <p className="text-sm text-gray-400">{user.role}</p>
        </div>

        <div className="rounded-lg border border-gray-700 bg-gray-800 p-4 flex flex-col gap-2">
          <p className="text-xs text-gray-500 mb-1">Posts (600ms — started after user)</p>
          {posts.map((p) => <p key={p.id} className="text-sm text-white">{p.title}</p>)}
        </div>

        <div className="rounded-lg border border-gray-700 bg-gray-800 p-4 flex flex-col gap-2">
          <p className="text-xs text-gray-500 mb-1">Comments (300ms — started after posts)</p>
          {comments.map((c) => <p key={c.id} className="text-sm text-white">{c.text}</p>)}
        </div>

        <Link href="/scenarios/data-fetching/good" className="text-sm text-green-400 hover:underline">
          → See the parallel version
        </Link>
      </div>
    </ScenarioLayout>
  );
}
