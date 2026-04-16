/**
 * GOOD: Parallel getServerSideProps
 *
 * Fix: Promise.all fires all fetches at once.
 * TTFB ≈ max(delays) = 600ms instead of sum ≈ 1300ms.
 *
 * Additional tip for Pages Router:
 *   If you have genuinely independent data, consider whether this page
 *   could use getStaticProps + ISR instead. Static pages are served from
 *   CDN with sub-millisecond TTFB — far better than any GSSP optimization.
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

  // All three fire simultaneously
  const [user, posts, comments] = await Promise.all([
    fakeFetch({ name: "Kevin Arnold", role: "Admin" }, 400),
    fakeFetch(
      [
        { id: 1, title: "Understanding React Fiber" },
        { id: 2, title: "Pages Router Data Fetching" },
      ],
      600
    ),
    fakeFetch(
      [{ id: 1, text: "Great post!" }, { id: 2, text: "Very helpful." }],
      300
    ),
  ]);

  return {
    props: { user, posts, comments, totalMs: Date.now() - before },
  };
};

export default function GSSPGood({
  user,
  posts,
  comments,
  totalMs,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <main className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-8 min-h-screen bg-gray-950 text-white">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2 py-1 rounded bg-green-950 text-green-400 border border-green-800">
            GOOD
          </span>
          <h1 className="text-2xl font-bold">getServerSideProps — Parallel</h1>
        </div>
        <p className="text-sm text-gray-400">
          TTFB ≈{" "}
          <strong className="text-green-400">{totalMs}ms</strong> — only the
          slowest fetch sets the ceiling. Reload to re-measure.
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

      <Link href="/getServerSideProps-bad" className="text-sm text-red-400 hover:underline">
        ← See the sequential version
      </Link>
    </main>
  );
}
