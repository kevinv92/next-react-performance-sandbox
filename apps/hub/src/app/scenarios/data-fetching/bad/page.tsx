/**
 * BAD: Waterfall Data Fetching (Server Component)
 *
 * Problem: Each fetch awaits the previous one. Total time =
 *   time(user) + time(posts) + time(comments)
 * instead of max(all three).
 *
 * How to observe:
 *   1. Open DevTools → Network tab
 *   2. Reload this page
 *   3. Filter by Fetch/XHR — you'll see requests fire one after another
 *      (each starts only after the previous finishes).
 *   4. Hover over the waterfall bars to see the sequential gap.
 *
 * Note: This is a React Server Component — it runs on the server.
 * The delay is visible in TTFB (Time to First Byte) and in the
 * Network waterfall for the page HTML request itself.
 */

// Simulated delay helper (stands in for real DB/API calls)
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

export default async function DataFetchingBad() {
  const before = Date.now();

  // Sequential awaits — each blocks the next
  const user = await getUser();      // 400ms
  const posts = await getPosts();    // +600ms
  const comments = await getComments(); // +300ms

  const totalMs = Date.now() - before; // ~1300ms

  return (
    <main className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2 py-1 rounded bg-red-950 text-red-400 border border-red-800">
            BAD
          </span>
          <h1 className="text-2xl font-bold text-white">Data Fetching — Waterfall</h1>
        </div>
        <p className="text-sm text-gray-400">
          Three sequential fetches. Total wait ={" "}
          <strong className="text-red-400">{totalMs}ms</strong> (sum of all
          delays). Reload to re-measure.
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

      <Link href="/scenarios/data-fetching/good" className="text-sm text-green-400 hover:underline">
        → See the parallel version
      </Link>
    </main>
  );
}
