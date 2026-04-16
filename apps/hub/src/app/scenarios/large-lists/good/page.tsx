"use client";

/**
 * GOOD: Virtualized Large List
 *
 * Fix: @tanstack/react-virtual renders only the rows visible in the viewport
 * (+ a small overscan buffer). The DOM node count stays constant (~20–30)
 * regardless of how many items exist.
 *
 * How to verify:
 *   1. Open DevTools → Elements and inspect the list container.
 *      You'll see ~20 rows instead of 10,000.
 *   2. Performance → Record → scroll fast → stop.
 *      Frames are consistent; no long scripting blocks.
 *   3. Memory tab heap is dramatically smaller than the bad version.
 *
 * Key API:
 *   useVirtualizer({ count, getScrollElement, estimateSize })
 *   - count: total items
 *   - getScrollElement: ref to the scrollable container
 *   - estimateSize: estimated row height (used for scroll thumb position)
 */

import { useRef, useState, useMemo } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import Link from "next/link";

const ITEM_COUNT = 10_000;
const ROW_HEIGHT = 40; // px

const items = Array.from({ length: ITEM_COUNT }, (_, i) => ({
  id: i,
  label: `Item #${i + 1}`,
  value: Math.floor(Math.random() * 1000),
}));

export default function LargeListGood() {
  const [filter, setFilter] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(
    () => (filter ? items.filter((item) => item.label.includes(filter)) : items),
    [filter]
  );

  const virtualizer = useVirtualizer({
    count: filtered.length,
    getScrollElement: () => containerRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 5,
  });

  return (
    <main className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2 py-1 rounded bg-green-950 text-green-400 border border-green-800">
            GOOD
          </span>
          <h1 className="text-2xl font-bold text-white">Large List — Virtualized</h1>
        </div>
        <p className="text-sm text-gray-400">
          {ITEM_COUNT.toLocaleString()} items, ~{virtualizer.getVirtualItems().length} DOM nodes.
          Inspect the list in Elements to confirm.
        </p>
      </header>

      <input
        type="text"
        placeholder="Filter items…"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-sm text-white placeholder:text-gray-500 outline-none focus:border-green-500"
      />

      {/* Scrollable container — virtualizer measures this */}
      <div
        ref={containerRef}
        className="rounded-xl border border-gray-700 bg-gray-900 overflow-auto h-[500px]"
      >
        {/* Total height creates the correct scrollbar size */}
        <div style={{ height: virtualizer.getTotalSize(), position: "relative" }}>
          {virtualizer.getVirtualItems().map((vItem) => {
            const item = filtered[vItem.index];
            return (
              <div
                key={vItem.key}
                style={{
                  position: "absolute",
                  top: vItem.start,
                  left: 0,
                  right: 0,
                  height: ROW_HEIGHT,
                }}
                className="flex justify-between items-center px-4 border-b border-gray-800 text-sm"
              >
                <span className="text-gray-300">{item.label}</span>
                <span className="font-mono text-green-400">{item.value}</span>
              </div>
            );
          })}
        </div>
      </div>

      <Link href="/scenarios/large-lists/bad" className="text-sm text-red-400 hover:underline">
        ← See the unvirtualized version
      </Link>
    </main>
  );
}
