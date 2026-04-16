"use client";

import { useState } from "react";
import Link from "next/link";

export type ProfilingToolId =
  | "react-profiler"
  | "chrome-performance"
  | "chrome-memory"
  | "chrome-network"
  | "chrome-coverage"
  | "node-inspector";

export interface ProfilingGuideConfig {
  tool: ProfilingToolId;
  /** Short numbered steps shown in the panel. */
  steps: string[];
  /** What the user should observe in the bad vs good version. */
  lookFor: { bad: string; good: string };
}

const TOOL_META: Record<
  ProfilingToolId,
  { label: string; icon: string; docsHref: string }
> = {
  "react-profiler": {
    label: "React Profiler",
    icon: "⚛",
    docsHref: "/tools/react-profiler",
  },
  "chrome-performance": {
    label: "CPU Profile",
    icon: "⏱",
    docsHref: "/tools/chrome-performance",
  },
  "chrome-memory": {
    label: "Memory",
    icon: "🧠",
    docsHref: "/tools/chrome-performance#memory",
  },
  "chrome-network": {
    label: "Network",
    icon: "🌐",
    docsHref: "/tools/chrome-performance#network",
  },
  "chrome-coverage": {
    label: "Coverage",
    icon: "📊",
    docsHref: "/tools/chrome-performance#coverage",
  },
  "node-inspector": {
    label: "Node Inspector",
    icon: "🔍",
    docsHref: "/tools/node-profiler",
  },
};

interface Props {
  variant: "bad" | "good";
  guides: ProfilingGuideConfig[];
}

export function ProfilingGuide({ variant, guides }: Props) {
  const [activeIdx, setActiveIdx] = useState(0);
  const active = guides[activeIdx];
  const meta = TOOL_META[active.tool];

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-mono text-gray-500 uppercase tracking-wider">
          Profiling Guide
        </p>
        <Link
          href={meta.docsHref}
          className="text-xs text-blue-400 hover:text-blue-300 underline-offset-2 hover:underline"
        >
          Full guide →
        </Link>
      </div>

      {/* Tool tabs */}
      <div className="flex flex-wrap gap-1.5">
        {guides.map((g, i) => {
          const m = TOOL_META[g.tool];
          return (
            <button
              key={g.tool}
              onClick={() => setActiveIdx(i)}
              className={`text-xs px-2.5 py-1 rounded-md transition-colors ${
                i === activeIdx
                  ? "bg-gray-700 text-white"
                  : "text-gray-500 hover:text-gray-300 hover:bg-gray-800"
              }`}
            >
              {m.icon} {m.label}
            </button>
          );
        })}
      </div>

      {/* Steps */}
      <ol className="flex flex-col gap-2">
        {active.steps.map((step, i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm text-gray-400">
            <span className="shrink-0 w-5 h-5 rounded-full bg-gray-800 text-gray-500 text-xs flex items-center justify-center font-mono leading-none">
              {i + 1}
            </span>
            <span className="leading-snug">{step}</span>
          </li>
        ))}
      </ol>

      {/* What to look for */}
      <div className="rounded-lg bg-gray-800/60 px-3 py-2.5 mt-1">
        <p className="text-xs text-gray-500 mb-1">
          {variant === "bad" ? "You should see:" : "Compared to bad:"}
        </p>
        <p className="text-sm text-gray-300 leading-snug">
          {variant === "bad" ? active.lookFor.bad : active.lookFor.good}
        </p>
      </div>
    </div>
  );
}
