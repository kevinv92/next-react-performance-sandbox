/**
 * BAD: getStaticProps Without ISR
 *
 * Problem: Without `revalidate`, this page is generated once at build time and
 * never refreshed automatically. To get updated content you must redeploy the
 * entire site — even for a single word change in blog content.
 *
 * Secondary problem: If the data fetch is slow, it blocks the entire build.
 * In large sites with hundreds of pages this compounds badly.
 *
 * How to observe:
 *   1. Run `npm run build` and note the build time.
 *   2. Change content in the fake data below and rebuild — you must wait for
 *      a full rebuild even though only this page changed.
 *   3. The page shows a "Generated at" timestamp — it will never update
 *      without a full redeploy.
 *
 * Compare with the good version which uses `revalidate: 60` (ISR).
 */

import type { GetStaticProps, InferGetStaticPropsType } from "next";
import Link from "next/link";

type Post = { id: number; title: string; summary: string };

type Props = {
  posts: Post[];
  generatedAt: string;
};

export const getStaticProps: GetStaticProps<Props> = async () => {
  // Simulate a slow CMS/API call at build time
  await new Promise((r) => setTimeout(r, 800));

  return {
    props: {
      posts: [
        { id: 1, title: "React Performance Deep Dive", summary: "Profiling, memo, and more." },
        { id: 2, title: "Next.js Pages vs App Router", summary: "When to use which." },
        { id: 3, title: "Virtualization Patterns", summary: "Rendering 100k rows efficiently." },
      ],
      generatedAt: new Date().toISOString(),
      // No `revalidate` — page is FROZEN after build
    },
  };
};

export default function StaticPropsBad({
  posts,
  generatedAt,
}: InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <main className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-8 min-h-screen bg-gray-950 text-white">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2 py-1 rounded bg-red-950 text-red-400 border border-red-800">
            BAD
          </span>
          <h1 className="text-2xl font-bold">getStaticProps — No ISR</h1>
        </div>
        <p className="text-sm text-gray-400">
          This page will never update after the initial build without a full
          redeploy. Generated at:{" "}
          <span className="text-red-400 font-mono text-xs">{generatedAt}</span>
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

      <Link href="/getStaticProps-good" className="text-sm text-green-400 hover:underline">
        → See the ISR version
      </Link>
    </main>
  );
}
