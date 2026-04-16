"use client";

import Link from "next/link";
import { type ReactNode } from "react";
import { WhyPanel, type WhyPanelProps } from "./WhyPanel";
import { ProfilingGuide, type ProfilingGuideConfig } from "./ProfilingGuide";

export interface ScenarioLayoutProps {
  title: string;
  variant: "bad" | "good";
  /** Scenario slug — used to build the cross-link URL, e.g. "rerenders". */
  slug: string;
  why: WhyPanelProps;
  guides: ProfilingGuideConfig[];
  /**
   * Optional live-metrics section rendered between the guide row and the demo.
   * Pass a ReactNode with metric badges, counters, etc.
   */
  metrics?: ReactNode;
  children: ReactNode;
}

export function ScenarioLayout({
  title,
  variant,
  slug,
  why,
  guides,
  metrics,
  children,
}: ScenarioLayoutProps) {
  const isBad = variant === "bad";
  const otherVariant = isBad ? "good" : "bad";
  const otherHref = `/scenarios/${slug}/${otherVariant}`;

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* ── Sticky header ── */}
      <header
        className={`sticky top-0 z-20 border-b backdrop-blur-md ${
          isBad
            ? "border-red-900/40 bg-red-950/40"
            : "border-green-900/40 bg-green-950/40"
        }`}
      >
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="text-gray-500 hover:text-gray-300 text-xs shrink-0 transition-colors"
            >
              ← Hub
            </Link>
            <span
              className={`shrink-0 text-xs font-mono px-2 py-0.5 rounded border ${
                isBad
                  ? "bg-red-950 text-red-400 border-red-800"
                  : "bg-green-950 text-green-400 border-green-800"
              }`}
            >
              {isBad ? "BAD" : "GOOD"}
            </span>
            <h1 className="font-semibold truncate text-sm sm:text-base">{title}</h1>
          </div>
          <Link
            href={otherHref}
            className={`shrink-0 text-xs px-3 py-1.5 rounded-lg border transition-colors ${
              isBad
                ? "border-green-800 text-green-400 hover:bg-green-950/50"
                : "border-red-800 text-red-400 hover:bg-red-950/50"
            }`}
          >
            {isBad ? "See fix →" : "← See problem"}
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8 flex flex-col gap-6">
        {/* ── Why panel + Profiling guide ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <WhyPanel variant={variant} {...why} />
          <ProfilingGuide variant={variant} guides={guides} />
        </div>

        {/* ── Live metrics (optional) ── */}
        {metrics && (
          <section className="rounded-xl border border-blue-900/40 bg-blue-950/10 p-4">
            <p className="text-xs font-mono text-blue-400 uppercase tracking-wider mb-3">
              Live Metrics
            </p>
            {metrics}
          </section>
        )}

        {/* ── Interactive demo ── */}
        <section className="rounded-xl border border-gray-800 bg-gray-900/40 p-6">
          <p className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-5">
            Demo
          </p>
          {children}
        </section>
      </div>
    </div>
  );
}
