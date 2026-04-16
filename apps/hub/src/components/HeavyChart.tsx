"use client";

/**
 * Simulated heavy chart component — dynamically imported in the good bundle
 * splitting example. In a real project this would be recharts, victory, D3, etc.
 */

// Simulate the parse/exec cost of a large library loading for the first time
const start = performance.now();
while (performance.now() - start < 50) {}

export default function HeavyChart({ data }: { data: number[] }) {
  const max = Math.max(...data);

  return (
    <div className="rounded-xl border border-gray-700 bg-gray-800 p-6">
      <p className="text-sm text-gray-400 mb-4">
        Chart loaded on demand — check Network tab for the separate chunk
      </p>
      <div className="flex items-end gap-1 h-32">
        {data.map((v, i) => (
          <div
            key={i}
            style={{ height: `${(v / max) * 100}%` }}
            className="flex-1 bg-green-500 rounded-t"
          />
        ))}
      </div>
    </div>
  );
}
