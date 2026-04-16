"use client";

/**
 * BAD: Client-Side Data Fetch in useEffect (Blocking Render)
 *
 * Problem: Page is served as an empty shell. Data fetches after hydration,
 * causing a visible blank/loading flash. This pattern:
 *   1. Shows a blank or skeleton layout on initial paint (bad LCP).
 *   2. Causes Cumulative Layout Shift (CLS) when content loads in.
 *   3. Means the data fetch starts AFTER the HTML arrives at the browser,
 *      AFTER React hydrates — maximum possible latency.
 *
 * How to observe:
 *   1. DevTools → Performance → Record → reload page → stop.
 *   2. See the initial paint is empty, followed by a layout shift when
 *      data arrives.
 *   3. Network tab: page HTML arrives first with no content, then a
 *      separate fetch for the data fires after hydration.
 *   4. Lighthouse → LCP and CLS scores will be poor.
 */

import { useState, useEffect } from "react";
import Link from "next/link";

type Post = { id: number; title: string; summary: string };

function usePosts() {
  const [posts, setPosts] = useState<Post[] | null>(null);

  useEffect(() => {
    // Simulates a slow API call that starts only after hydration
    const timer = setTimeout(() => {
      setPosts([
        { id: 1, title: "React Performance Deep Dive", summary: "Profiling, memo, and more." },
        { id: 2, title: "Next.js Pages vs App Router", summary: "When to use which." },
        { id: 3, title: "Virtualization Patterns", summary: "Rendering 100k rows efficiently." },
      ]);
    }, 1200); // 1.2s delay — user sees nothing useful for over a second

    return () => clearTimeout(timer);
  }, []);

  return posts;
}

export default function BlockingRenderBad() {
  const posts = usePosts();

  return (
    <main className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-8 min-h-screen bg-gray-950 text-white">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2 py-1 rounded bg-red-950 text-red-400 border border-red-800">
            BAD
          </span>
          <h1 className="text-2xl font-bold">Blocking Client Render</h1>
        </div>
        <p className="text-sm text-gray-400">
          Data fetches in useEffect — page is blank for ~1.2s after load.
          Notice the layout shift when posts appear.
        </p>
      </header>

      {posts === null ? (
        // Blank loading state causes CLS when real content arrives
        <div className="text-gray-600 text-sm">Loading posts…</div>
      ) : (
        <div className="flex flex-col gap-3">
          {posts.map((p) => (
            <div key={p.id} className="rounded-lg border border-gray-700 bg-gray-800 p-4">
              <p className="font-semibold">{p.title}</p>
              <p className="text-sm text-gray-400 mt-1">{p.summary}</p>
            </div>
          ))}
        </div>
      )}

      <Link href="/blocking-render-good" className="text-sm text-green-400 hover:underline">
        → See the server-rendered version
      </Link>
    </main>
  );
}
