/**
 * BAD: Sequential getServerSideProps
 *
 * Problem: Each await blocks the next. The user receives NO HTML until all
 * three fetches complete. This directly inflates TTFB on every single request.
 *
 * How to observe:
 *   1. Open DevTools → Network → disable cache (Ctrl+Shift+R)
 *   2. Click on the document request for this page
 *   3. In Timing tab: "Waiting (TTFB)" = ~1300ms
 *   4. Compare with the good version where TTFB ≈ 600ms
 *
 * Pages Router note: Unlike Server Components, getServerSideProps runs
 * server-side but its result is not streamed — the entire page HTML is
 * withheld until getServerSideProps resolves.
 */

import type { GetServerSideProps, InferGetServerSidePropsType } from "next";
import Link from "next/link";

async function fakeFetch<T>(data: T, delayMs: number): Promise<T> {
  await new Promise((r) => setTimeout(r, delayMs));
  return data;
}

type Props = {
  user: { name: string; role: string };
  posts: { id: number; title: string }[];
  comments: { id: number; text: string }[];
  totalMs: number;
};

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  const before = Date.now();

  // Sequential — each one must finish before the next starts
  const user = await fakeFetch({ name: "Kevin Arnold", role: "Admin" }, 400);
  const posts = await fakeFetch(
    [
      { id: 1, title: "Understanding React Fiber" },
      { id: 2, title: "Pages Router Data Fetching" },
    ],
    600
  );
  const comments = await fakeFetch(
    [{ id: 1, text: "Great post!" }, { id: 2, text: "Very helpful." }],
    300
  );

  return {
    props: { user, posts, comments, totalMs: Date.now() - before },
  };
};

export default function GSSPBad({
  user,
  posts,
  comments,
  totalMs,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <main className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-8 min-h-screen bg-gray-950 text-white">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2 py-1 rounded bg-red-950 text-red-400 border border-red-800">
            BAD
          </span>
          <h1 className="text-2xl font-bold">getServerSideProps — Sequential</h1>
        </div>
        <p className="text-sm text-gray-400">
          TTFB ≈{" "}
          <strong className="text-red-400">{totalMs}ms</strong> — page was
          withheld until all fetches completed. Reload to re-measure.
        </p>
      </header>

      <div className="rounded-xl border border-gray-700 bg-gray-800 p-4">
        <p className="text-sm text-gray-400">User</p>
        <p className="font-semibold">{user.name}</p>
        <p className="text-xs text-gray-500">{user.role}</p>
      </div>

      <div className="rounded-xl border border-gray-700 bg-gray-800 p-4 flex flex-col gap-2">
        <p className="text-sm text-gray-400">Posts</p>
        {posts.map((p) => (
          <p key={p.id} className="text-sm">{p.title}</p>
        ))}
      </div>

      <div className="rounded-xl border border-gray-700 bg-gray-800 p-4 flex flex-col gap-2">
        <p className="text-sm text-gray-400">Comments</p>
        {comments.map((c) => (
          <p key={c.id} className="text-sm">{c.text}</p>
        ))}
      </div>

      <Link href="/getServerSideProps-good" className="text-sm text-green-400 hover:underline">
        → See the parallel version
      </Link>
    </main>
  );
}
