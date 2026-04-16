"use client";

import { useState } from "react";
import { ScenarioLayout } from "@/components/scenario/ScenarioLayout";
import { RenderTracker } from "@/components/scenario/RenderTracker";

// ─── Child components (intentionally NOT memoized) ───────────────────────────

function StaticCard({ title }: { title: string }) {
  // Busy-work so the profiler shows measurable time per render
  // eslint-disable-next-line react-hooks/purity -- intentional: simulates render cost for profiling demo
  const start = performance.now();
  // eslint-disable-next-line react-hooks/purity
  while (performance.now() - start < 3) {}

  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-700 bg-gray-800 px-4 py-3">
      <span className="text-sm text-gray-300">{title}</span>
      {/* wasted=true → flashes red because this component should NOT re-render */}
      <RenderTracker label="renders" wasted />
    </div>
  );
}

function ActionButton({ onClick }: { onClick: () => void }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-700 bg-gray-800 px-4 py-3">
      <button
        onClick={onClick}
        className="rounded-md bg-red-700 hover:bg-red-600 text-white px-4 py-1.5 text-sm font-medium transition-colors"
      >
        Increment counter
      </button>
      <RenderTracker label="renders" />
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function ReRendersBad() {
  const [count, setCount] = useState(0);
  // Inline arrow: new function reference on every render
  const handleIncrement = () => setCount((c) => c + 1);

  return (
    <ScenarioLayout
      title="Unnecessary Re-renders"
      variant="bad"
      slug="rerenders"
      why={{
        headline:
          "Every child re-renders when the parent's counter changes — even children that don't use the counter.",
        points: [
          "No React.memo on StaticCard or ActionButton — React always re-renders them",
          "handleIncrement is recreated as a new function reference on every render",
          "With 6 cards × 3ms each, clicking costs ~20ms of wasted work per click",
        ],
        note: "Watch the render badges flash red on every click. Each flash = wasted work.",
      }}
      guides={[
        {
          tool: "react-profiler",
          steps: [
            "Install React DevTools extension if not already installed",
            "Open DevTools → ⚛ Profiler tab",
            'Click ● Record, then click "Increment counter" 5 times, then ■ Stop',
            "In the flamegraph, every commit shows ALL components colored (rendered)",
            "Click a StaticCard bar → right panel shows: \"Parent rendered\" as the reason",
          ],
          lookFor: {
            bad: "All 6 StaticCard bars are colored (not gray) on every single commit — they all re-rendered even though their props never changed.",
            good: "StaticCard bars are gray (did not render). Only the counter value updates.",
          },
        },
        {
          tool: "chrome-performance",
          steps: [
            "DevTools → Performance → set CPU throttle to 4×",
            "Click ● Record",
            "Click 'Increment counter' 10 times quickly",
            "Click ■ Stop",
            "In the Main thread flame chart, look for repeating yellow blocks",
          ],
          lookFor: {
            bad: "~20ms Scripting blocks on each click — 6 StaticCards × 3ms each.",
            good: "~1ms blocks — only the counter element updates.",
          },
        },
      ]}
      metrics={
        <div className="flex flex-wrap gap-6 text-sm">
          <Metric label="Counter" value={count} />
          <Metric label="Expected card renders" value={count === 0 ? 1 : count + 1} note="(should be 1)" />
          <Metric
            label="Wasted renders"
            value={count * 6}
            note="(6 cards × count)"
            danger
          />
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
}: {
  label: string;
  value: number;
  note?: string;
  danger?: boolean;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <p className="text-xs text-gray-500">{label}</p>
      <p className={`text-2xl font-mono font-bold ${danger ? "text-red-400" : "text-white"}`}>
        {value}
      </p>
      {note && <p className="text-xs text-gray-600">{note}</p>}
    </div>
  );
}
