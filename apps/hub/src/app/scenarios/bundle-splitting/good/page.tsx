"use client";

/**
 * GOOD: Dynamic Import / Code Splitting
 *
 * Fix: next/dynamic (wraps React.lazy + Suspense) defers loading HeavyChart
 * until the user actually requests it. The component's code is in a separate
 * JS chunk that is only fetched on demand.
 *
 * How to verify:
 *   1. Chrome DevTools → Network tab → reload with cache disabled
 *   2. Notice the initial bundle is smaller — no chart code yet.
 *   3. Click "Load chart" and watch a new chunk request appear in Network.
 *   4. Coverage tab: 0% unused chart code on initial load.
 *   5. Lighthouse TTI should be lower than the bad version.
 *
 * next/dynamic options:
 *   - loading: () => <Skeleton /> — shown while the chunk downloads
 *   - ssr: false — skip server-render (good for browser-only libs like D3)
 */

import dynamic from "next/dynamic";
import { useState } from "react";
import Link from "next/link";

// The chunk for HeavyChart is NOT included in the initial bundle
const HeavyChart = dynamic(
  () => import("@/components/HeavyChart"),
  {
    loading: () => (
      <div className="rounded-xl border border-gray-700 bg-gray-800 p-6 animate-pulse h-48" />
    ),
    ssr: false,
  }
);

const chartData = Array.from({ length: 20 }, () => Math.floor(Math.random() * 100) + 10);

export default function BundleSplittingGood() {
  const [show, setShow] = useState(false);

  return (
    <main className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2 py-1 rounded bg-green-950 text-green-400 border border-green-800">
            GOOD
          </span>
          <h1 className="text-2xl font-bold text-white">Bundle Splitting — Dynamic Import</h1>
        </div>
        <p className="text-sm text-gray-400">
          HeavyChart loads on demand via{" "}
          <code className="text-green-400">next/dynamic</code>. Watch the
          Network tab to see the separate chunk appear when you click the button.
        </p>
      </header>

      <button
        onClick={() => setShow(true)}
        className="self-start rounded-lg bg-green-700 hover:bg-green-600 text-white px-4 py-2 text-sm font-medium transition-colors"
      >
        Load chart
      </button>

      {show && <HeavyChart data={chartData} />}

      <Link href="/scenarios/bundle-splitting/bad" className="text-sm text-red-400 hover:underline">
        ← See the statically imported version
      </Link>
    </main>
  );
}
