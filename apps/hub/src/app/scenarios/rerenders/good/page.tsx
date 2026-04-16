"use client";

/**
 * GOOD: Preventing Unnecessary Re-renders
 *
 * Fixes applied vs the bad version:
 *   1. React.memo wraps StaticCard — React skips re-rendering it when props
 *      haven't changed (shallow equality check).
 *   2. useCallback stabilises the handleIncrement reference so ActionButton
 *      (also memo'd) doesn't re-render when the parent does.
 *
 * How to verify the fix:
 *   1. Open React DevTools → Profiler → Start profiling
 *   2. Click "Increment counter" several times
 *   3. Stop profiling
 *   4. In the flame graph only the Counter display and ActionButton (first
 *      click) re-render. StaticCard rows are grayed out = skipped.
 *
 * When NOT to use memo/useCallback:
 *   - Components that almost always receive new props (memoizing costs more)
 *   - Simple leaf nodes where re-render cost < memo overhead
 *   Profile first, optimise second.
 */

import { memo, useCallback, useState } from "react";
import Link from "next/link";

const StaticCard = memo(function StaticCard({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  const start = performance.now();
  while (performance.now() - start < 2) {
    // Same busy work — but now only runs when props actually change
  }

  return (
    <div className="rounded-lg border border-gray-700 bg-gray-800 p-4">
      <h3 className="font-semibold text-white">{title}</h3>
      <p className="text-sm text-gray-400 mt-1">{body}</p>
    </div>
  );
});

const ActionButton = memo(function ActionButton({
  onClick,
}: {
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-lg bg-green-700 hover:bg-green-600 text-white px-4 py-2 text-sm font-medium transition-colors"
    >
      Increment counter
    </button>
  );
});

export default function ReRendersGood() {
  const [count, setCount] = useState(0);

  // Stable reference — ActionButton and StaticCard won't re-render due to this
  const handleIncrement = useCallback(() => setCount((c) => c + 1), []);

  return (
    <main className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2 py-1 rounded bg-green-950 text-green-400 border border-green-800">
            GOOD
          </span>
          <h1 className="text-2xl font-bold text-white">Unnecessary Re-renders — Fixed</h1>
        </div>
        <p className="text-gray-400 text-sm">
          <code className="text-green-400">React.memo</code> +{" "}
          <code className="text-green-400">useCallback</code> ensure only the
          counter display updates. Profile to confirm cards are skipped.
        </p>
      </header>

      <div className="flex items-center gap-4">
        <ActionButton onClick={handleIncrement} />
        <span className="text-2xl font-mono text-white">{count}</span>
      </div>

      <div className="grid gap-3">
        {Array.from({ length: 6 }, (_, i) => (
          <StaticCard
            key={i}
            title={`Static Card ${i + 1}`}
            body="This card is memoized — it only re-renders if its props change."
          />
        ))}
      </div>

      <Link href="/scenarios/rerenders/bad" className="text-sm text-red-400 hover:underline">
        ← See the bad version
      </Link>
    </main>
  );
}
