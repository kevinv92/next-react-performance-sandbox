"use client";

/**
 * GOOD: Memoized Expensive Computation
 *
 * Fix: useMemo(() => slowFibonacci(n), [n])
 *   - The result is cached between renders.
 *   - React only re-runs the function when `n` changes.
 *   - Toggling the theme no longer triggers the computation at all.
 *
 * How to verify:
 *   1. Chrome DevTools → Performance → Record
 *   2. Toggle the theme switch rapidly 5–10 times
 *   3. Stop recording — the flame chart should show only tiny scripting blocks
 *      because fibonacci is not running.
 *   4. Change `n` with the slider — now fibonacci runs once, result is cached.
 *
 * Rule of thumb: useMemo for computations > ~1ms that depend on stable inputs.
 */

import { useMemo, useState } from "react";
import Link from "next/link";

function slowFibonacci(n: number): number {
  if (n <= 1) return n;
  return slowFibonacci(n - 1) + slowFibonacci(n - 2);
}

export default function ExpensiveComputeGood() {
  const [n, setN] = useState(38);
  const [dark, setDark] = useState(true);

  // Only recomputes when `n` changes — theme toggles skip this entirely
  const result = useMemo(() => slowFibonacci(n), [n]);

  return (
    <main
      className={`max-w-2xl mx-auto px-6 py-12 flex flex-col gap-8 ${
        dark ? "text-white" : "text-gray-900"
      }`}
    >
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2 py-1 rounded bg-green-950 text-green-400 border border-green-800">
            GOOD
          </span>
          <h1 className="text-2xl font-bold">Expensive Computations — Fixed</h1>
        </div>
        <p className="text-sm opacity-70">
          Theme toggles are instant — the memoized result is reused.
          Only sliding <code className="text-green-400">n</code> triggers a new computation.
        </p>
      </header>

      <div className="flex flex-col gap-4 rounded-xl border border-gray-700 bg-gray-800 p-6">
        <label className="flex flex-col gap-1">
          <span className="text-sm text-gray-300">n = {n}</span>
          <input
            type="range"
            min={30}
            max={42}
            value={n}
            onChange={(e) => setN(Number(e.target.value))}
            className="w-full"
          />
        </label>

        <p className="text-lg font-mono text-green-300">
          fibonacci({n}) = {result}
        </p>
      </div>

      <button
        onClick={() => setDark((d) => !d)}
        className="self-start rounded-lg bg-green-700 hover:bg-green-600 text-white px-4 py-2 text-sm font-medium transition-colors"
      >
        Toggle theme (no recompute — cached result used)
      </button>

      <Link href="/scenarios/expensive-compute/bad" className="text-sm text-red-400 hover:underline">
        ← See the bad version
      </Link>
    </main>
  );
}
