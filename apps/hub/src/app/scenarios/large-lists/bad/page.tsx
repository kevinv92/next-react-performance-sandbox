"use client";

import { useState, useEffect, useRef } from "react";
import { ScenarioLayout } from "@/components/scenario/ScenarioLayout";

const ITEM_COUNT = 10_000;
const items = Array.from({ length: ITEM_COUNT }, (_, i) => ({
  id: i,
  label: `Item #${String(i + 1).padStart(5, "0")}`,
  value: Math.floor(Math.random() * 1000),
}));

function ListRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between items-center px-4 py-2 border-b border-gray-800 text-sm">
      <span className="text-gray-300">{label}</span>
      <span className="font-mono text-yellow-400">{value}</span>
    </div>
  );
}

function DomNodeCounter({ containerRef }: { containerRef: React.RefObject<HTMLDivElement | null> }) {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const n = el.querySelectorAll("*").length;
    // queueMicrotask avoids calling setState synchronously in an effect body
    queueMicrotask(() => setCount(n));
  });
  return (
    <span className="font-mono font-bold text-2xl text-red-400">
      {count?.toLocaleString() ?? "…"}
    </span>
  );
}

export default function LargeListBad() {
  const [filter, setFilter] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const [renderMs, setRenderMs] = useState<number | null>(null);

  const filtered = filter
    ? items.filter((item) => item.label.includes(filter))
    : items;

  useEffect(() => {
    const t = performance.now();
    // Measure time until after the DOM is committed
    requestAnimationFrame(() => setRenderMs(Math.round(performance.now() - t)));
  }, [filtered.length]);

  return (
    <ScenarioLayout
      title="Large List Rendering"
      variant="bad"
      slug="large-lists"
      why={{
        headline: `All ${ITEM_COUNT.toLocaleString()} rows are mounted in the DOM at once — even the 9,980 that are off-screen.`,
        points: [
          "Every item is a real DOM node: 10k divs × ~300 bytes each = ~3MB of DOM",
          "Initial render blocks the main thread while the browser constructs the layout tree",
          "Scrolling forces the browser to composite thousands of off-screen layers",
          "Filtering re-renders the entire list synchronously",
        ],
        note: "Open DevTools → Console and run: document.querySelectorAll('*').length. Compare with the virtualized version.",
      }}
      guides={[
        {
          tool: "chrome-memory",
          steps: [
            "DevTools → Memory → take a Heap Snapshot",
            "Note the snapshot size and DOM node count",
            "Load the good (virtualized) version and take another snapshot",
            "Compare: DOM node count should drop from ~10k to ~30",
            "Or run in Console: document.querySelectorAll('*').length",
          ],
          lookFor: {
            bad: "~10,000+ DOM nodes in the list container. Heap snapshot is significantly larger.",
            good: "~20–30 DOM nodes in the list container regardless of item count.",
          },
        },
        {
          tool: "chrome-performance",
          steps: [
            "DevTools → Performance → ● Record → reload this page → ■ Stop",
            "Look at the initial parse: large purple Rendering block on load",
            "Then scroll the list fast while recording — look for red frames",
            "Bottom-Up tab: look for 'Layout' and 'Recalculate Style' high in the list",
          ],
          lookFor: {
            bad: "Long initial render (~100–500ms). Dropped frames during scroll. Large layout blocks.",
            good: "Fast initial render (<20ms). Smooth 60fps scroll. Tiny layout recalcs.",
          },
        },
      ]}
      metrics={
        <div className="flex flex-wrap gap-6 text-sm items-end">
          <div className="flex flex-col gap-0.5">
            <p className="text-xs text-gray-500">Items rendered</p>
            <p className="text-2xl font-mono font-bold text-red-400">
              {filtered.length.toLocaleString()}
            </p>
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-xs text-gray-500">DOM nodes (in list)</p>
            <DomNodeCounter containerRef={containerRef} />
          </div>
          {renderMs !== null && (
            <div className="flex flex-col gap-0.5">
              <p className="text-xs text-gray-500">Last render</p>
              <p className={`text-2xl font-mono font-bold ${renderMs > 100 ? "text-red-400" : "text-yellow-400"}`}>
                {renderMs}ms
              </p>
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
          className="rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-sm text-white placeholder:text-gray-500 outline-none focus:border-red-500"
        />
        <div ref={containerRef} className="rounded-xl border border-gray-700 bg-gray-900 overflow-auto h-[400px]">
          {filtered.map((item) => (
            <ListRow key={item.id} label={item.label} value={item.value} />
          ))}
        </div>
      </div>
    </ScenarioLayout>
  );
}
