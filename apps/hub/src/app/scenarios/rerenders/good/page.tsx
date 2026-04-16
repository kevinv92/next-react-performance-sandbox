"use client";

import { memo, useCallback, useState } from "react";
import { ScenarioLayout } from "@/components/scenario/ScenarioLayout";
import { RenderTracker } from "@/components/scenario/RenderTracker";

// ─── Memoized child components ────────────────────────────────────────────────

const StaticCard = memo(function StaticCard({ title }: { title: string }) {
  // eslint-disable-next-line react-hooks/purity -- intentional: simulates render cost for profiling demo
  const start = performance.now();
  // eslint-disable-next-line react-hooks/purity
  while (performance.now() - start < 3) {}

  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-700 bg-gray-800 px-4 py-3">
      <span className="text-sm text-gray-300">{title}</span>
      {/* Should stay at 1 — memo prevents re-renders when props are equal */}
      <RenderTracker label="renders" />
    </div>
  );
});

const ActionButton = memo(function ActionButton({
  onClick,
}: {
  onClick: () => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-700 bg-gray-800 px-4 py-3">
      <button
        onClick={onClick}
        className="rounded-md bg-green-700 hover:bg-green-600 text-white px-4 py-1.5 text-sm font-medium transition-colors"
      >
        Increment counter
      </button>
      <RenderTracker label="renders" />
    </div>
  );
});

// ─── Page ────────────────────────────────────────────────────────────────────

export default function ReRendersGood() {
  const [count, setCount] = useState(0);

  // Stable reference — ActionButton won't re-render because of this prop
  const handleIncrement = useCallback(() => setCount((c) => c + 1), []);

  return (
    <ScenarioLayout
      title="Unnecessary Re-renders"
      variant="good"
      slug="rerenders"
      why={{
        headline:
          "React.memo + useCallback prevent child re-renders. Only the counter value updates.",
        points: [
          "React.memo wraps StaticCard: React does a shallow prop comparison before rendering",
          "React.memo wraps ActionButton: onClick is stabilized so the comparison passes",
          "useCallback gives handleIncrement a stable reference across parent renders",
          "Clicking now costs ~1ms instead of ~20ms — no wasted component work",
        ],
        note: "Watch the StaticCard render badges stay at 1 no matter how many times you click.",
      }}
      guides={[
        {
          tool: "react-profiler",
          steps: [
            "Open DevTools → ⚛ Profiler tab → ● Record",
            "Click 'Increment counter' 5 times → ■ Stop",
            "In the flamegraph, StaticCard bars should be gray on every commit after the first",
            "Click any gray StaticCard → right panel shows: 'Did not render'",
            "ActionButton also stays gray after the initial render",
          ],
          lookFor: {
            bad: "All 6 StaticCard bars are colored on every commit.",
            good: "StaticCard bars are gray (skipped). Only the counter text node re-renders.",
          },
        },
        {
          tool: "chrome-performance",
          steps: [
            "DevTools → Performance → 4× CPU throttle → ● Record",
            "Click 10 times → ■ Stop",
            "Main thread scripting blocks should be <2ms per click",
          ],
          lookFor: {
            bad: "~20ms scripting blocks per click.",
            good: "~1ms blocks — close to minimum React overhead.",
          },
        },
      ]}
      metrics={
        <div className="flex flex-wrap gap-6 text-sm">
          <Metric label="Counter" value={count} />
          <Metric label="Card renders (each)" value={1} note="(stays at 1)" success />
          <Metric label="Wasted renders" value={0} success />
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        <ActionButton onClick={handleIncrement} />
        <p className="text-3xl font-mono text-white text-center py-2">{count}</p>
        {Array.from({ length: 6 }, (_, i) => (
          <StaticCard key={i} title={`Static Card ${i + 1}`} />
        ))}
      </div>
    </ScenarioLayout>
  );
}

function Metric({
  label,
  value,
  note,
  danger,
  success,
}: {
  label: string;
  value: number;
  note?: string;
  danger?: boolean;
  success?: boolean;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <p className="text-xs text-gray-500">{label}</p>
      <p
        className={`text-2xl font-mono font-bold ${
          danger ? "text-red-400" : success ? "text-green-400" : "text-white"
        }`}
      >
        {value}
      </p>
      {note && <p className="text-xs text-gray-600">{note}</p>}
    </div>
  );
}
