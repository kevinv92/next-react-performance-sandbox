"use client";

/**
 * BAD: Static import — HeavyChart is in the initial JS bundle.
 * Its code is downloaded, parsed, and executed before the user even
 * clicks the button.
 */

import { useState } from "react";
import { ScenarioLayout } from "@/components/scenario/ScenarioLayout";
// Static import: always included in this page's chunk
import HeavyChartStatic from "@/components/HeavyChartStatic";

const chartData = Array.from({ length: 20 }, () => Math.floor(Math.random() * 100) + 10);

export default function BundleSplittingBad() {
  const [show, setShow] = useState(false);

  return (
    <ScenarioLayout
      title="Bundle Splitting"
      variant="bad"
      slug="bundle-splitting"
      why={{
        headline:
          "HeavyChart is statically imported — its code lands in the initial bundle even before the user asks for it.",
        points: [
          "Static import = always included, always parsed, always executed at startup",
          "In a real app, charting libraries (recharts, chart.js) add 100–500kB to every page",
          "Users on slow connections pay the download cost for code they may never see",
          "Time to Interactive (TTI) is delayed by parse + execution of unused code",
        ],
        note: "Open DevTools → Coverage tab → reload. The chart code shows as red (unused) on initial load.",
      }}
      guides={[
        {
          tool: "chrome-coverage",
          steps: [
            "DevTools → ⋮ More tools → Coverage",
            "Click the ● Reload button in the Coverage panel",
            "After the page loads, find the JS chunk for this page",
            "Look at the red (unused) percentage — chart code is loaded but unused",
            "Now click 'Load chart' — the % used increases as chart code executes",
          ],
          lookFor: {
            bad: "Chart code is in the initial bundle. High unused % before clicking the button.",
            good: "Chart code is in a separate chunk. Initial bundle shows 0% chart code. A new network request appears when you click the button.",
          },
        },
        {
          tool: "chrome-network",
          steps: [
            "DevTools → Network → disable cache → reload",
            "Filter by JS. Look at the chunks downloaded on initial load",
            "The page chunk is larger (includes chart code)",
            "No additional request when clicking 'Load chart' — it was already loaded",
          ],
          lookFor: {
            bad: "Larger initial JS chunk. No new network request on button click.",
            good: "Smaller initial chunk. A new chunk request fires the moment you click 'Load chart'.",
          },
        },
      ]}
      metrics={
        <div className="flex flex-wrap gap-6 text-sm">
          <div className="flex flex-col gap-0.5">
            <p className="text-xs text-gray-500">Chart code in initial bundle</p>
            <p className="text-2xl font-mono font-bold text-red-400">Yes</p>
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-xs text-gray-500">Est. wasted parse cost</p>
            <p className="text-2xl font-mono font-bold text-red-400">~50ms</p>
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
          HeavyChart is already in memory even though it&apos;s not shown yet. Click the button —
          no network request will fire (already loaded).
        </p>
        <button
          onClick={() => setShow(true)}
          className="self-start rounded-md bg-red-700 hover:bg-red-600 text-white px-4 py-2 text-sm font-medium transition-colors"
        >
          Load chart (already in bundle)
        </button>
        {show && <HeavyChartStatic data={chartData} color="red" />}
      </div>
    </ScenarioLayout>
  );
}
