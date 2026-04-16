"use client";

/**
 * HeavyChartStatic — intentionally NOT dynamically imported.
 * Used by the bundle-splitting BAD scenario to demonstrate that
 * static imports are always included in the initial bundle.
 *
 * The simulated parse cost runs at module load time (not on first render),
 * so it runs even if the chart is never shown.
 */

// Module-level cost: runs when this file is first imported (i.e., on page load)
const moduleLoadStart = performance.now();
// Simulate ~50ms of heavy library initialization (parse + setup)
while (performance.now() - moduleLoadStart < 50) {}

export default function HeavyChartStatic({
  data,
  color = "yellow",
}: {
  data: number[];
  color?: string;
}) {
  const max = Math.max(...data);
  return (
    <div className="rounded-xl border border-gray-700 bg-gray-800 p-5">
      <p className="text-xs text-gray-500 mb-3">
        This component was in the bundle from the start — no network request needed (but
        you paid the parse cost on page load).
      </p>
      <div className="flex items-end gap-1 h-28">
        {data.map((v, i) => (
          <div
            key={i}
            style={{ height: `${(v / max) * 100}%` }}
            className={`flex-1 rounded-t ${color === "red" ? "bg-red-500" : "bg-yellow-500"}`}
          />
        ))}
      </div>
    </div>
  );
}
