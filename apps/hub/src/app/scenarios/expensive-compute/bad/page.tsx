"use client";

import { useState } from "react";
import { ScenarioLayout } from "@/components/scenario/ScenarioLayout";
import { RenderTracker } from "@/components/scenario/RenderTracker";

// Deliberately O(2^n) recursive fibonacci
function slowFib(n: number): number {
  if (n <= 1) return n;
  return slowFib(n - 1) + slowFib(n - 2);
}

export default function ExpensiveComputeBad() {
  const [n, setN] = useState(36);
  const [dark, setDark] = useState(true);

  // Runs on EVERY render — even when only `dark` changed
  // eslint-disable-next-line react-hooks/purity -- intentional: measuring render cost is the demonstration
  const t0 = performance.now();
  const result = slowFib(n);
  // eslint-disable-next-line react-hooks/purity
  const computeMs = Math.round(performance.now() - t0);

  return (
    <ScenarioLayout
      title="Expensive Computations"
      variant="bad"
      slug="expensive-compute"
      why={{
        headline:
          "slowFib(n) runs synchronously inside render on every state change — including the unrelated theme toggle.",
        points: [
          "No useMemo: the result is recomputed from scratch each render",
          "O(2^n) complexity — fib(36) requires ~150 million recursive calls",
          "Theme toggle triggers a parent re-render, which re-runs the computation even though n hasn't changed",
          "Each recompute blocks the main thread for 100–500ms at n=36",
        ],
        note: "Toggle the theme and watch the UI freeze. The computation blocks painting.",
      }}
      guides={[
        {
          tool: "chrome-performance",
          steps: [
            "DevTools → Performance → 4× CPU throttle → ● Record",
            "Click 'Toggle theme' 5 times quickly → ■ Stop",
            "In the Main timeline find the large yellow scripting blocks",
            "Click one → look at the call stack. slowFib will dominate it",
            "Check the Long Tasks section (red triangles) — each toggle is a long task",
          ],
          lookFor: {
            bad: "100–500ms long scripting blocks on every theme toggle. The page is unresponsive during each one.",
            good: "Theme toggles are <1ms. Computation only runs when the n slider changes.",
          },
        },
        {
          tool: "react-profiler",
          steps: [
            "Open ⚛ Profiler → ● Record",
            "Click 'Toggle theme' 5 times → ■ Stop",
            "Each commit bar is very tall (slow render) even though n didn't change",
            "The ranked chart shows this component at the top by self-time",
          ],
          lookFor: {
            bad: "Tall bars on every theme toggle commit. Every render costs 100–500ms.",
            good: "Theme toggle commits are tiny. Only n-change commits are tall.",
          },
        },
      ]}
      metrics={
        <div className="flex flex-wrap gap-6 text-sm">
          <Metric label="n" value={n} />
          <Metric label="fib(n)" value={result} />
          <Metric label="Compute time" unit="ms" value={computeMs} danger={computeMs > 50} />
          <Metric label="Triggered by" value={dark ? "dark" : "light"} isString />
        </div>
      }
    >
      <div className={`flex flex-col gap-5 ${dark ? "text-white" : "text-gray-900"}`}>
        <div className="flex items-center gap-3">
          <RenderTracker label="page renders" wasted />
        </div>

        <label className="flex flex-col gap-2">
          <span className="text-sm text-gray-400">n = {n} (drag to change)</span>
          <input
            type="range"
            min={28}
            max={40}
            value={n}
            onChange={(e) => setN(Number(e.target.value))}
            className="w-full max-w-sm"
          />
        </label>

        <div className="rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 font-mono text-sm">
          <span className="text-gray-400">fibonacci({n}) = </span>
          <span className="text-yellow-300 font-bold">{result}</span>
          <span className="text-red-400 ml-4">({computeMs}ms)</span>
        </div>

        <button
          onClick={() => setDark((d) => !d)}
          className="self-start rounded-md bg-red-700 hover:bg-red-600 text-white px-4 py-1.5 text-sm font-medium transition-colors"
        >
          Toggle theme — triggers recompute even though n is unchanged
        </button>
      </div>
    </ScenarioLayout>
  );
}

function Metric({
  label,
  value,
  unit,
  danger,
  isString,
}: {
  label: string;
  value: number | string;
  unit?: string;
  danger?: boolean;
  isString?: boolean;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <p className="text-xs text-gray-500">{label}</p>
      <p className={`text-xl font-mono font-bold ${danger ? "text-red-400" : "text-white"}`}>
        {isString ? value : typeof value === "number" ? value.toLocaleString() : value}
        {unit && <span className="text-sm text-gray-500 ml-1">{unit}</span>}
      </p>
    </div>
  );
}
