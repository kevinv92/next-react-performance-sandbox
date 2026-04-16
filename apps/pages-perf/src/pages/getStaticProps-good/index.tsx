/**
 * GOOD: getStaticProps With ISR (Incremental Static Regeneration)
 *
 * Fix: `revalidate: 60` tells Next.js to:
 *   1. Serve the cached static page immediately (sub-ms TTFB from CDN).
 *   2. After 60 seconds, regenerate the page in the background on the next
 *      request — without blocking any user.
 *   3. Swap the stale page for the new one once regeneration finishes.
 *
 * Result:
 *   - Users always get a fast response (no TTFB wait).
 *   - Content is never more than 60 seconds stale.
 *   - You don't need to redeploy the whole site for content changes.
 *
 * How to observe:
 *   1. Build and start: `npm run build && npm start`
 *   2. Visit this page — note the "Generated at" timestamp.
 *   3. Wait 60+ seconds and reload — Next.js regenerates in the background.
 *   4. Reload once more — the timestamp has updated, with no rebuild needed.
 *
 * When ISR isn't enough:
 *   Use getServerSideProps for data that must be fresh on every single request
 *   (e.g., personalized content, real-time inventory).
 */

import type { GetStaticProps, InferGetStaticPropsType } from "next";
import Link from "next/link";

type Post = { id: number; title: string; summary: string };

type Props = {
  posts: Post[];
  generatedAt: string;
};

export const getStaticProps: GetStaticProps<Props> = async () => {
  await new Promise((r) => setTimeout(r, 800));

  return {
    props: {
      posts: [
        { id: 1, title: "React Performance Deep Dive", summary: "Profiling, memo, and more." },
        { id: 2, title: "Next.js Pages vs App Router", summary: "When to use which." },
        { id: 3, title: "Virtualization Patterns", summary: "Rendering 100k rows efficiently." },
      ],
      generatedAt: new Date().toISOString(),
    },
    // After 60s, regenerate this page on the next request
    revalidate: 60,
  };
};

export default function StaticPropsGood({
  posts,
  generatedAt,
}: InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <main className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-8 min-h-screen bg-gray-950 text-white">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2 py-1 rounded bg-green-950 text-green-400 border border-green-800">
            GOOD
          </span>
          <h1 className="text-2xl font-bold">getStaticProps — ISR</h1>
        </div>
        <p className="text-sm text-gray-400">
          Static HTML served instantly. Regenerates in background every 60s.
          Generated at:{" "}
          <span className="text-green-400 font-mono text-xs">{generatedAt}</span>
        </p>
      </header>

      <div className="flex flex-col gap-3">
        {posts.map((p) => (
          <div key={p.id} className="rounded-lg border border-gray-700 bg-gray-800 p-4">
            <p className="font-semibold">{p.title}</p>
            <p className="text-sm text-gray-400 mt-1">{p.summary}</p>
          </div>
        ))}
      </div>

      <Link href="/getStaticProps-bad" className="text-sm text-red-400 hover:underline">
        ← See the version without ISR
      </Link>
    </main>
  );
}
