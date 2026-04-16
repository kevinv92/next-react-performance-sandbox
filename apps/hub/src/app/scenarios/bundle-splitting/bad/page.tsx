"use client";

/**
 * BAD: No Code Splitting
 *
 * Problem: HeavyChart is imported at the top of the module. Even though it
 * is only shown after the user clicks "Load chart", its code is bundled into
 * the initial JS payload and parsed at startup.
 *
 * How to observe:
 *   1. Chrome DevTools → Network tab → reload with cache disabled (Ctrl+Shift+R)
 *   2. Look at the JS bundle sizes — the chart library is included even before
 *      the user has asked for it.
 *   3. DevTools → Coverage tab → reload → see the % of JS that is unused on
 *      initial load.
 *   4. Lighthouse → TTI (Time to Interactive) will be higher than the good version.
 *
 * In production apps this pattern is multiplied across dozens of routes,
 * resulting in megabytes of JS parsed before the page is interactive.
 */

import { useState } from "react";
import Link from "next/link";

// Simulate a heavy 3rd-party charting component
// In a real app this could be recharts, chart.js, D3, etc. (100–500kB)
function HeavyChart({ data }: { data: number[] }) {
  // Simulate startup cost of a heavy library
  const start = performance.now();
  while (performance.now() - start < 50) {}

  return (
    <div className="rounded-xl border border-gray-700 bg-gray-800 p-6">
      <p className="text-sm text-gray-400 mb-4">Chart (simulated heavy component)</p>
      <div className="flex items-end gap-1 h-32">
        {data.map((v, i) => (
          <div
            key={i}
            style={{ height: `${(v / Math.max(...data)) * 100}%` }}
            className="flex-1 bg-red-500 rounded-t"
          />
        ))}
      </div>
    </div>
  );
}

const chartData = Array.from({ length: 20 }, () => Math.floor(Math.random() * 100) + 10);

export default function BundleSplittingBad() {
  const [show, setShow] = useState(false);

  return (
    <main className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2 py-1 rounded bg-red-950 text-red-400 border border-red-800">
            BAD
          </span>
          <h1 className="text-2xl font-bold text-white">Bundle Splitting — No Code Split</h1>
        </div>
        <p className="text-sm text-gray-400">
          HeavyChart is statically imported — its code is in the initial bundle
          even before the user clicks the button.
        </p>
      </header>

      <button
        onClick={() => setShow(true)}
        className="self-start rounded-lg bg-red-700 hover:bg-red-600 text-white px-4 py-2 text-sm font-medium transition-colors"
      >
        Load chart
      </button>

      {show && <HeavyChart data={chartData} />}

      <Link href="/scenarios/bundle-splitting/good" className="text-sm text-green-400 hover:underline">
        → See the dynamically imported version
      </Link>
    </main>
  );
}
