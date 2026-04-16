"use client";

/**
 * BAD: Rendering a Large List Without Virtualization
 *
 * Problem: All 10,000 rows are mounted in the DOM simultaneously.
 *   - Initial render takes hundreds of milliseconds.
 *   - 10k DOM nodes consume significant memory.
 *   - Scroll performance degrades because the browser must composite
 *     the entire list on every frame.
 *
 * How to observe:
 *   1. Open Chrome DevTools → Performance → Record
 *   2. Reload this page
 *   3. Stop recording after the list appears
 *   4. Look at "Rendering" and "Painting" timeline — long blocks on load.
 *   5. Also check Memory tab: heap is much larger than the good version.
 *   6. Scroll the list while recording — look for dropped frames (red bars).
 */

import { useState } from "react";
import Link from "next/link";

const ITEM_COUNT = 10_000;

const items = Array.from({ length: ITEM_COUNT }, (_, i) => ({
  id: i,
  label: `Item #${i + 1}`,
  value: Math.floor(Math.random() * 1000),
}));

function ListItem({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between items-center px-4 py-2 border-b border-gray-800 text-sm">
      <span className="text-gray-300">{label}</span>
      <span className="font-mono text-yellow-400">{value}</span>
    </div>
  );
}

export default function LargeListBad() {
  const [filter, setFilter] = useState("");

  const filtered = filter
    ? items.filter((item) => item.label.includes(filter))
    : items;

  return (
    <main className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2 py-1 rounded bg-red-950 text-red-400 border border-red-800">
            BAD
          </span>
          <h1 className="text-2xl font-bold text-white">Large List — No Virtualization</h1>
        </div>
        <p className="text-sm text-gray-400">
          All {ITEM_COUNT.toLocaleString()} rows are in the DOM right now.
          Check DevTools Memory tab to see heap size.
        </p>
      </header>

      <input
        type="text"
        placeholder="Filter items…"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-sm text-white placeholder:text-gray-500 outline-none focus:border-red-500"
      />

      <div className="rounded-xl border border-gray-700 bg-gray-900 overflow-auto h-[500px]">
        {filtered.map((item) => (
          <ListItem key={item.id} label={item.label} value={item.value} />
        ))}
      </div>

      <Link href="/scenarios/large-lists/good" className="text-sm text-green-400 hover:underline">
        → See the virtualized version
      </Link>
    </main>
  );
}
