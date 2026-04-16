/**
 * GOOD: Server-Side Data Fetch (getServerSideProps)
 *
 * Fix: Move the data fetch to getServerSideProps. Next.js renders the full
 * HTML with content on the server, so:
 *   1. First paint includes the actual content (good LCP).
 *   2. No layout shift — content was there from the start (CLS = 0).
 *   3. No client-side fetch needed at all.
 *
 * Alternative for mostly-static content: getStaticProps + revalidate (ISR).
 *
 * How to verify:
 *   1. DevTools → Network → reload. View the HTML response — it already
 *      contains the post titles and summaries.
 *   2. Performance → Record → reload — first paint is meaningful, no blank.
 *   3. Lighthouse LCP and CLS scores will be significantly better.
 *
 * When client fetching is appropriate:
 *   - User-specific data that changes during the session (e.g., shopping cart)
 *   - Data that should not be in the server-rendered HTML (private/auth-gated)
 *   - Background refreshes after initial load (use SWR or React Query for these)
 */

import type { GetServerSideProps, InferGetServerSidePropsType } from "next";
import Link from "next/link";

type Post = { id: number; title: string; summary: string };

type Props = { posts: Post[] };

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  // Data available before the page HTML is sent to the browser
  await new Promise((r) => setTimeout(r, 400)); // simulate API

  return {
    props: {
      posts: [
        { id: 1, title: "React Performance Deep Dive", summary: "Profiling, memo, and more." },
        { id: 2, title: "Next.js Pages vs App Router", summary: "When to use which." },
        { id: 3, title: "Virtualization Patterns", summary: "Rendering 100k rows efficiently." },
      ],
    },
  };
};

export default function BlockingRenderGood({
  posts,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <main className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-8 min-h-screen bg-gray-950 text-white">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2 py-1 rounded bg-green-950 text-green-400 border border-green-800">
            GOOD
          </span>
          <h1 className="text-2xl font-bold">Server-Rendered Content</h1>
        </div>
        <p className="text-sm text-gray-400">
          Content is in the HTML from the server — no loading flash, no CLS.
          Inspect the page source to confirm the post titles are present.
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

      <Link href="/blocking-render-bad" className="text-sm text-red-400 hover:underline">
        ← See the client-fetch version
      </Link>
    </main>
  );
}
