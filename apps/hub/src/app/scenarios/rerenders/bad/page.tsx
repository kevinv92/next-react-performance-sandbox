"use client";

/**
 * BAD: Unnecessary Re-renders
 *
 * Problem: Every child component re-renders whenever the parent's counter
 * increments, even though the children don't use that state.
 *
 * How to observe:
 *   1. Open React DevTools → Profiler tab
 *   2. Click "Start profiling"
 *   3. Click the "Increment counter" button a few times
 *   4. Stop profiling
 *   5. In the flame graph you'll see ALL components highlighted on every click,
 *      even StaticCard which never changes.
 *
 * Root causes:
 *   - Children are defined as plain functions — no React.memo
 *   - The callback passed to ActionButton is re-created every render (new
 *     reference), so even memoized children would bail-out fail here
 */

import { useState } from "react";
import Link from "next/link";

// Simulates a component that does real work on every render
function StaticCard({ title, body }: { title: string; body: string }) {
  // Intentional render-time side effect so the Profiler shows work being done
  const start = performance.now();
  while (performance.now() - start < 2) {
    // ~2ms of busy work to make re-renders visible in the profiler
  }

  return (
    <div className="rounded-lg border border-gray-700 bg-gray-800 p-4">
      <h3 className="font-semibold text-white">{title}</h3>
      <p className="text-sm text-gray-400 mt-1">{body}</p>
    </div>
  );
}

function ActionButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="rounded-lg bg-red-700 hover:bg-red-600 text-white px-4 py-2 text-sm font-medium transition-colors"
    >
      Increment counter
    </button>
  );
}

export default function ReRendersBad() {
  const [count, setCount] = useState(0);

  // New function reference on every render — defeats any future memoization
  const handleIncrement = () => setCount((c) => c + 1);

  return (
    <main className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2 py-1 rounded bg-red-950 text-red-400 border border-red-800">
            BAD
          </span>
          <h1 className="text-2xl font-bold text-white">Unnecessary Re-renders</h1>
        </div>
        <p className="text-gray-400 text-sm">
          The counter is the only state, but <strong>every component</strong>{" "}
          re-renders on each click. Profile it to see the wasted work.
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
            body="This card has no dependency on the counter, yet it re-renders on every click."
          />
        ))}
      </div>

      <Link href="/scenarios/rerenders/good" className="text-sm text-green-400 hover:underline">
        → See the fixed version
      </Link>
    </main>
  );
}
