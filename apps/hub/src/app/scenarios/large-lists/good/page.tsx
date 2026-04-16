"use client";

import { useRef, useState, useMemo, useEffect } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ScenarioLayout } from "@/components/scenario/ScenarioLayout";

const ITEM_COUNT = 10_000;
const ROW_HEIGHT = 40;

const items = Array.from({ length: ITEM_COUNT }, (_, i) => ({
  id: i,
  label: `Item #${String(i + 1).padStart(5, "0")}`,
  value: Math.floor(Math.random() * 1000),
}));

export default function LargeListGood() {
  const [filter, setFilter] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const [renderMs, setRenderMs] = useState<number | null>(null);

  const filtered = useMemo(
    () => (filter ? items.filter((item) => item.label.includes(filter)) : items),
    [filter]
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Virtual returns functions that can't be memoized; safe here because we don't pass virtualizer to memoized children
  const virtualizer = useVirtualizer({
    count: filtered.length,
    getScrollElement: () => containerRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 5,
  });

  const virtualItems = virtualizer.getVirtualItems();

  useEffect(() => {
    const t = performance.now();
    requestAnimationFrame(() => setRenderMs(Math.round(performance.now() - t)));
  }, [filtered.length]);

  return (
    <ScenarioLayout
      title="Large List Rendering"
      variant="good"
      slug="large-lists"
      why={{
        headline:
          "useVirtualizer renders only the rows visible in the viewport (~20). DOM node count stays constant as you scroll.",
        points: [
          "overscan: 5 means at most ~30 DOM nodes exist at any time regardless of list size",
          "Total scroll height is simulated via a single tall div — the scrollbar is accurate",
          "Filtering recalculates the virtual window but doesn't add more DOM nodes",
          "Works for 10k or 10 million items — the DOM cost is always O(viewport / row height)",
        ],
        note: "Inspect the list container in DevTools → Elements while scrolling. Watch the DOM nodes recycle.",
      }}
      guides={[
        {
          tool: "chrome-memory",
          steps: [
            "DevTools → Memory → take a Heap Snapshot",
            "Note the DOM node count (run: document.querySelectorAll('*').length in Console)",
            "Scroll the list from top to bottom",
            "Take another snapshot — node count should be unchanged",
          ],
          lookFor: {
            bad: "~10,000+ DOM nodes. Heap snapshot scales linearly with item count.",
            good: "~30 DOM nodes in the list. Heap stays constant as you scroll.",
          },
        },
        {
          tool: "chrome-performance",
          steps: [
            "DevTools → Performance → ● Record → scroll the list fast → ■ Stop",
            "Frames bar: should be all green (smooth 60fps)",
            "No large layout/rendering blocks during scroll",
          ],
          lookFor: {
            bad: "Dropped frames during scroll. Large layout recalc blocks.",
            good: "Consistent 60fps. Only small incremental style recalcs on each scroll frame.",
          },
        },
      ]}
      metrics={
        <div className="flex flex-wrap gap-6 text-sm items-end">
          <div className="flex flex-col gap-0.5">
            <p className="text-xs text-gray-500">Total items</p>
            <p className="text-2xl font-mono font-bold text-white">
              {filtered.length.toLocaleString()}
            </p>
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-xs text-gray-500">DOM nodes rendered</p>
            <p className="text-2xl font-mono font-bold text-green-400">
              {virtualItems.length}
            </p>
          </div>
          {renderMs !== null && (
            <div className="flex flex-col gap-0.5">
              <p className="text-xs text-gray-500">Last render</p>
              <p className="text-2xl font-mono font-bold text-green-400">{renderMs}ms</p>
            </div>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <input
          type="text"
          placeholder="Filter items…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-sm text-white placeholder:text-gray-500 outline-none focus:border-green-500"
        />
        <div
          ref={containerRef}
          className="rounded-xl border border-gray-700 bg-gray-900 overflow-auto h-[400px]"
        >
          <div style={{ height: virtualizer.getTotalSize(), position: "relative" }}>
            {virtualItems.map((vItem) => {
              const item = filtered[vItem.index];
              return (
                <div
                  key={vItem.key}
                  style={{ position: "absolute", top: vItem.start, left: 0, right: 0, height: ROW_HEIGHT }}
                  className="flex justify-between items-center px-4 border-b border-gray-800 text-sm"
                >
                  <span className="text-gray-300">{item.label}</span>
                  <span className="font-mono text-green-400">{item.value}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </ScenarioLayout>
  );
}
