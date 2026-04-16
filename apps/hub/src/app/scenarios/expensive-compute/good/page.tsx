"use client";

import { useMemo, useState } from "react";
import { ScenarioLayout } from "@/components/scenario/ScenarioLayout";
import { RenderTracker } from "@/components/scenario/RenderTracker";

function slowFib(n: number): number {
  if (n <= 1) return n;
  return slowFib(n - 1) + slowFib(n - 2);
}

export default function ExpensiveComputeGood() {
  const [n, setN] = useState(36);
  const [dark, setDark] = useState(true);

  // Cached: only recomputes when n changes. Theme toggles skip it entirely.
  // eslint-disable-next-line react-hooks/purity -- intentional: measuring useMemo cache-hit vs miss cost
  const t0 = performance.now();
  const result = useMemo(() => slowFib(n), [n]);
  // eslint-disable-next-line react-hooks/purity
  const computeMs = Math.round(performance.now() - t0); // near-zero on cache hits

  return (
    <ScenarioLayout
      title="Expensive Computations"
      variant="good"
      slug="expensive-compute"
      why={{
        headline:
          "useMemo caches the result. slowFib only runs when n changes. Theme toggles cost <1ms.",
        points: [
          "useMemo(() => slowFib(n), [n]) — result is memoized between renders",
          "Theme toggle only changes `dark`, not n — the cached value is returned immediately",
          "On a cache hit, computeMs ≈ 0ms regardless of how expensive the function is",
          "The dependency array [n] is the only thing that can invalidate the cache",
        ],
        note: "Toggle the theme — the UI responds instantly. Slide n — now the computation runs and you feel the cost once.",
      }}
      guides={[
        {
          tool: "chrome-performance",
          steps: [
            "DevTools → Performance → 4× CPU throttle → ● Record",
            "Click 'Toggle theme' 5 times, then drag n slider once → ■ Stop",
            "Theme toggles: tiny yellow scripting blocks (<1ms)",
            "n slider change: one larger block (the actual computation)",
            "Long Tasks: should be zero or one (only on the slider drag)",
          ],
          lookFor: {
            bad: "Every theme toggle is a 100–500ms long task.",
            good: "Theme toggles are invisible in the timeline. Only slider drags create a scripting block.",
          },
        },
        {
          tool: "react-profiler",
          steps: [
            "⚛ Profiler → ● Record → toggle theme 5× → drag n once → ■ Stop",
            "Theme toggle commits: commit bars are short (fast render)",
            "n-change commit: tall bar (computation ran)",
          ],
          lookFor: {
            bad: "All commits are tall — theme toggles trigger expensive compute.",
            good: "Theme toggle commits are near-zero height. n change is tall but expected.",
          },
        },
      ]}
      metrics={
        <div className="flex flex-wrap gap-6 text-sm">
          <Metric label="n" value={n} />
          <Metric label="fib(n)" value={result} />
          <Metric
            label="Compute time"
            unit="ms"
            value={computeMs}
            success={computeMs < 2}
          />
          <Metric label="Triggered by" value={dark ? "dark" : "light"} isString />
        </div>
      }
    >
      <div className={`flex flex-col gap-5 ${dark ? "text-white" : "text-gray-900"}`}>
        <div className="flex items-center gap-3">
          <RenderTracker label="page renders" />
          <span className="text-xs text-gray-500">
            (page re-renders on theme toggle, but compute is cached)
          </span>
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
          <span className="text-green-300 font-bold">{result}</span>
          <span className="text-green-400 ml-4">
            ({computeMs}ms {computeMs < 2 ? "— cached ✓" : "— computed"})
          </span>
        </div>

        <button
          onClick={() => setDark((d) => !d)}
          className="self-start rounded-md bg-green-700 hover:bg-green-600 text-white px-4 py-1.5 text-sm font-medium transition-colors"
        >
          Toggle theme — instant, no recompute
        </button>
      </div>
    </ScenarioLayout>
  );
}

function Metric({
  label,
  value,
  unit,
  success,
  isString,
}: {
  label: string;
  value: number | string;
  unit?: string;
  success?: boolean;
  isString?: boolean;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <p className="text-xs text-gray-500">{label}</p>
      <p className={`text-xl font-mono font-bold ${success ? "text-green-400" : "text-white"}`}>
        {isString ? value : typeof value === "number" ? value.toLocaleString() : value}
        {unit && <span className="text-sm text-gray-500 ml-1">{unit}</span>}
      </p>
    </div>
  );
}
