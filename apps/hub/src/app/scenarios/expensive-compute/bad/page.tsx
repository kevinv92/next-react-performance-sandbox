"use client";

/**
 * BAD: Expensive Computation in Render
 *
 * Problem: slowFibonacci runs on *every* render — including re-renders caused
 * by the unrelated `theme` toggle. There is no caching; the same input
 * recomputes from scratch each time.
 *
 * How to observe:
 *   1. Chrome DevTools → Performance → Record
 *   2. Toggle the theme switch rapidly 5–10 times
 *   3. Stop recording
 *   4. In the flame chart look for long yellow "Scripting" blocks.
 *      Each one is a render that blocked the main thread.
 *   5. Also try: React DevTools Profiler — each render bar will be very tall.
 */

import { useState } from "react";
import Link from "next/link";

// Deliberately slow recursive fibonacci — O(2^n)
function slowFibonacci(n: number): number {
  if (n <= 1) return n;
  return slowFibonacci(n - 1) + slowFibonacci(n - 2);
}

export default function ExpensiveComputeBad() {
  const [n, setN] = useState(38);
  const [dark, setDark] = useState(true);

  // Runs on EVERY render — even when only `dark` changed
  const result = slowFibonacci(n);

  return (
    <main
      className={`max-w-2xl mx-auto px-6 py-12 flex flex-col gap-8 ${
        dark ? "text-white" : "text-gray-900"
      }`}
    >
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2 py-1 rounded bg-red-950 text-red-400 border border-red-800">
            BAD
          </span>
          <h1 className="text-2xl font-bold">Expensive Computations</h1>
        </div>
        <p className="text-sm opacity-70">
          Toggling the theme re-runs fibonacci(n) from scratch every time.
          Notice the UI lag.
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

        <p className="text-lg font-mono text-yellow-300">
          fibonacci({n}) = {result}
        </p>
      </div>

      {/* This toggle has nothing to do with fibonacci */}
      <button
        onClick={() => setDark((d) => !d)}
        className="self-start rounded-lg bg-red-700 hover:bg-red-600 text-white px-4 py-2 text-sm font-medium transition-colors"
      >
        Toggle theme (unrelated — but still triggers recompute)
      </button>

      <Link href="/scenarios/expensive-compute/good" className="text-sm text-green-400 hover:underline">
        → See the fixed version
      </Link>
    </main>
  );
}
