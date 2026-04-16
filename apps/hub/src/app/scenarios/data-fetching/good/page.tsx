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

export default async function DataFetchingGood() {
  // eslint-disable-next-line react-hooks/purity -- async Server Component, not a React render; runs once per request on the server
  const t0 = Date.now();

  // All three start at the same time — total = max(400, 600, 300) = 600ms
  const [user, posts, comments] = await Promise.all([
    getUser(),
    getPosts(),
    getComments(),
  ]);

  // eslint-disable-next-line react-hooks/purity -- async Server Component
  const totalMs = Date.now() - t0;

  return (
    <ScenarioLayout
      title="Data Fetching Waterfalls"
      variant="good"
      slug="data-fetching"
      why={{
        headline:
          "Promise.all fires all three fetches simultaneously. Total time = slowest request, not the sum.",
        points: [
          "Promise.all starts getUser, getPosts, and getComments at the exact same millisecond",
          "All three run in parallel on the server's event loop",
          "Total wait = max(400, 600, 300) = 600ms instead of 1300ms",
          "This pattern saves ~700ms per page load for this example",
        ],
        note: "When fetches ARE dependent (e.g., you need the user ID to fetch posts), await the first then parallel-fetch everything that depends on it: await Promise.all([getPosts(user.id), getFollowers(user.id)]).",
      }}
      guides={[
        {
          tool: "chrome-network",
          steps: [
            "DevTools → Network → disable cache → reload this page",
            "Click the document request → Timing tab",
            "TTFB should be ~600ms (vs ~1300ms in the bad version)",
            "The 700ms difference is pure server-side savings before any HTML even arrives",
          ],
          lookFor: {
            bad: "TTFB ~1300ms.",
            good: "TTFB ~600ms — half the wait time.",
          },
        },
        {
          tool: "node-inspector",
          steps: [
            "NODE_OPTIONS='--inspect' pnpm dev → chrome://inspect → Profiler",
            "Record → reload this page → Stop",
            "In the CPU profile: three parallel setTimeout callbacks all start at t=0",
            "They overlap completely — no sequential gaps",
          ],
          lookFor: {
            bad: "Three sequential timer chains.",
            good: "Three overlapping timers — all start at the same time.",
          },
        },
      ]}
      metrics={
        <div className="flex flex-wrap gap-6 text-sm">
          <div className="flex flex-col gap-0.5">
            <p className="text-xs text-gray-500">Server total time</p>
            <p className="text-2xl font-mono font-bold text-green-400">{totalMs}ms</p>
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-xs text-gray-500">Sequential would have taken</p>
            <p className="text-2xl font-mono font-bold text-gray-500">~1300ms</p>
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-xs text-gray-500">Time saved</p>
            <p className="text-2xl font-mono font-bold text-green-400">~{1300 - totalMs}ms</p>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="text-xs text-gray-500">
          All three fetches ran in parallel on the server. The TTFB reflects the slowest
          one (posts, 600ms). Reload to re-time.
        </p>

        <div className="rounded-lg border border-gray-700 bg-gray-800 p-4">
          <p className="text-xs text-gray-500 mb-1">User (400ms — ran in parallel)</p>
          <p className="font-semibold text-white">{user.name}</p>
          <p className="text-sm text-gray-400">{user.role}</p>
        </div>

        <div className="rounded-lg border border-gray-700 bg-gray-800 p-4 flex flex-col gap-2">
          <p className="text-xs text-gray-500 mb-1">Posts (600ms — ran in parallel, sets the ceiling)</p>
          {posts.map((p) => <p key={p.id} className="text-sm text-white">{p.title}</p>)}
        </div>

        <div className="rounded-lg border border-gray-700 bg-gray-800 p-4 flex flex-col gap-2">
          <p className="text-xs text-gray-500 mb-1">Comments (300ms — ran in parallel)</p>
          {comments.map((c) => <p key={c.id} className="text-sm text-white">{c.text}</p>)}
        </div>

        <Link href="/scenarios/data-fetching/bad" className="text-sm text-red-400 hover:underline">
          ← See the sequential version
        </Link>
      </div>
    </ScenarioLayout>
  );
}
