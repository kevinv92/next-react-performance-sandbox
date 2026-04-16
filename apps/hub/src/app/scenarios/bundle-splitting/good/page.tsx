"use client";

/**
 * GOOD: Dynamic import via next/dynamic.
 * HeavyChart's chunk is only fetched when the user clicks "Load chart".
 * The initial bundle does not contain chart code at all.
 */

import { useState } from "react";
import dynamic from "next/dynamic";
import { ScenarioLayout } from "@/components/scenario/ScenarioLayout";

// next/dynamic = React.lazy + Suspense, with SSR control
const HeavyChart = dynamic(
  () => import("@/components/HeavyChart").then((m) => ({ default: m.default })),
  {
    loading: () => (
      <div className="rounded-xl border border-gray-700 bg-gray-800 animate-pulse h-40 flex items-center justify-center">
        <span className="text-xs text-gray-600">Loading chart chunk…</span>
      </div>
    ),
    ssr: false, // chart is browser-only
  }
);

const chartData = Array.from({ length: 20 }, () => Math.floor(Math.random() * 100) + 10);

export default function BundleSplittingGood() {
  const [show, setShow] = useState(false);

  return (
    <ScenarioLayout
      title="Bundle Splitting"
      variant="good"
      slug="bundle-splitting"
      why={{
        headline:
          "next/dynamic defers the chart chunk until the user requests it. Initial bundle is smaller and parses faster.",
        points: [
          "dynamic() creates a split point — webpack emits chart code as a separate .js chunk",
          "The chunk is only downloaded when show becomes true (lazy evaluation)",
          "loading: () => <Skeleton> gives instant visual feedback while the chunk downloads",
          "ssr: false skips server rendering for browser-only libraries (e.g., canvas-based charts)",
        ],
        note: "Watch the Network tab when you click the button — a new chunk request fires, then the chart renders.",
      }}
      guides={[
        {
          tool: "chrome-coverage",
          steps: [
            "DevTools → ⋮ More tools → Coverage → Reload",
            "Note that chart code is NOT present in the initial JS files",
            "Click 'Load chart' — a new file appears in Coverage (the lazy chunk)",
            "That file will show 100% usage immediately after it loads",
          ],
          lookFor: {
            bad: "Chart code red/unused in initial bundle.",
            good: "No chart code in initial load. New chunk appears only after button click with 100% usage.",
          },
        },
        {
          tool: "chrome-network",
          steps: [
            "Network → disable cache → reload",
            "Note the smaller initial JS chunk size vs the bad version",
            "Click 'Load chart' — watch a new chunk request appear in Network",
            "The request fires, downloads, and the chart renders",
          ],
          lookFor: {
            bad: "Large initial chunk, no new request on button click.",
            good: "Smaller initial chunk. New chunk request fires on button click.",
          },
        },
      ]}
      metrics={
        <div className="flex flex-wrap gap-6 text-sm">
          <div className="flex flex-col gap-0.5">
            <p className="text-xs text-gray-500">Chart code in initial bundle</p>
            <p className="text-2xl font-mono font-bold text-green-400">No</p>
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-xs text-gray-500">Parse cost on load</p>
            <p className="text-2xl font-mono font-bold text-green-400">~0ms</p>
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-xs text-gray-500">Chart visible</p>
            <p className="text-2xl font-mono font-bold text-white">{show ? "Yes" : "No"}</p>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <p className="text-sm text-gray-400">
          Chart code lives in a separate chunk. Click below — watch the Network tab for the
          on-demand request, then the loading skeleton, then the chart.
        </p>
        <button
          onClick={() => setShow(true)}
          className="self-start rounded-md bg-green-700 hover:bg-green-600 text-white px-4 py-2 text-sm font-medium transition-colors"
        >
          Load chart (fetches chunk on demand)
        </button>
        {show && <HeavyChart data={chartData} />}
      </div>
    </ScenarioLayout>
  );
}
