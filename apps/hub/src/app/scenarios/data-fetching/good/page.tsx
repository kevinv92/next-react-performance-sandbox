/**
 * GOOD: Parallel Data Fetching (Server Component)
 *
 * Fix: Promise.all fires all fetches simultaneously.
 * Total time = max(user, posts, comments) ≈ 600ms instead of ~1300ms.
 *
 * How to verify:
 *   1. Compare the "total wait" displayed here vs the bad version.
 *   2. DevTools → Network → reload — all three requests fire at the same time.
 *
 * When sequential IS correct:
 *   - Fetch B depends on a value from Fetch A (e.g., user ID → user posts)
 *   - In that case, fetch A first, then parallel-fetch everything that
 *     depends on it: await Promise.all([getPosts(userId), getFollowers(userId)])
 *
 * Next.js bonus: fetch() calls are automatically deduped within a render pass,
 * so you can safely call the same fetch in multiple Server Components.
 */

async function fakeFetch<T>(data: T, delayMs: number): Promise<T> {
  await new Promise((r) => setTimeout(r, delayMs));
  return data;
}

async function getUser() {
  return fakeFetch({ id: 1, name: "Kevin Arnold", role: "Admin" }, 400);
}

async function getPosts() {
  return fakeFetch(
    [
      { id: 1, title: "Understanding React Fiber" },
      { id: 2, title: "Next.js 15 Server Components" },
    ],
    600
  );
}

async function getComments() {
  return fakeFetch(
    [
      { id: 1, text: "Great post!" },
      { id: 2, text: "Very helpful, thanks." },
    ],
    300
  );
}

import Link from "next/link";

export default async function DataFetchingGood() {
  const before = Date.now();

  // All three fire at once — total time ≈ max(400, 600, 300) = 600ms
  const [user, posts, comments] = await Promise.all([
    getUser(),
    getPosts(),
    getComments(),
  ]);

  const totalMs = Date.now() - before;

  return (
    <main className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2 py-1 rounded bg-green-950 text-green-400 border border-green-800">
            GOOD
          </span>
          <h1 className="text-2xl font-bold text-white">Data Fetching — Parallel</h1>
        </div>
        <p className="text-sm text-gray-400">
          Three parallel fetches via <code className="text-green-400">Promise.all</code>.
          Total wait ={" "}
          <strong className="text-green-400">{totalMs}ms</strong> (max of all
          delays, not sum). Reload to re-measure.
        </p>
      </header>

      <div className="rounded-xl border border-gray-700 bg-gray-800 p-4">
        <p className="text-sm text-gray-400">User</p>
        <p className="text-white font-semibold">{user.name}</p>
        <p className="text-xs text-gray-500">{user.role}</p>
      </div>

      <div className="rounded-xl border border-gray-700 bg-gray-800 p-4 flex flex-col gap-2">
        <p className="text-sm text-gray-400">Posts</p>
        {posts.map((p) => (
          <p key={p.id} className="text-white text-sm">{p.title}</p>
        ))}
      </div>

      <div className="rounded-xl border border-gray-700 bg-gray-800 p-4 flex flex-col gap-2">
        <p className="text-sm text-gray-400">Comments</p>
        {comments.map((c) => (
          <p key={c.id} className="text-white text-sm">{c.text}</p>
        ))}
      </div>

      <Link href="/scenarios/data-fetching/bad" className="text-sm text-red-400 hover:underline">
        ← See the waterfall version
      </Link>
    </main>
  );
}
