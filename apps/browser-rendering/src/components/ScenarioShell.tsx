"use client";

import Link from "next/link";
import { type ReactNode } from "react";
import { VitalsDashboard } from "./VitalsMonitor";

interface Cause {
  text: string;
}

export interface ScenarioShellProps {
  title: string;
  variant: "bad" | "good";
  slug: string;
  why: { headline: string; points: Cause[] };
  tool: { name: string; steps: string[]; lookFor: { bad: string; good: string } };
  resources?: { label: string; href: string }[];
  children: ReactNode;
}

export function ScenarioShell({
  title, variant, slug, why, tool, resources, children,
}: ScenarioShellProps) {
  const isBad = variant === "bad";
  const otherHref = `/scenarios/${slug}/${isBad ? "good" : "bad"}`;

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className={`sticky top-0 z-20 border-b backdrop-blur-md ${
        isBad ? "border-red-900/40 bg-red-950/40" : "border-green-900/40 bg-green-950/40"
      }`}>
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="text-gray-500 hover:text-gray-300 text-xs shrink-0">← Home</Link>
            <span className={`shrink-0 text-xs font-mono px-2 py-0.5 rounded border ${
              isBad ? "bg-red-950 text-red-400 border-red-800" : "bg-green-950 text-green-400 border-green-800"
            }`}>
              {isBad ? "BAD" : "GOOD"}
            </span>
            <h1 className="font-semibold truncate text-sm sm:text-base">{title}</h1>
          </div>
          <Link href={otherHref} className={`shrink-0 text-xs px-3 py-1.5 rounded-lg border transition-colors ${
            isBad ? "border-green-800 text-green-400 hover:bg-green-950/50"
                  : "border-red-800 text-red-400 hover:bg-red-950/50"
          }`}>
            {isBad ? "See fix →" : "← See problem"}
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8 flex flex-col gap-6">
        {/* Why + Tool guide */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Why panel */}
          <div className={`rounded-xl border p-5 flex flex-col gap-3 ${
            isBad ? "border-red-900/50 bg-red-950/10" : "border-green-900/50 bg-green-950/10"
          }`}>
            <p className={`text-xs font-mono uppercase tracking-wider ${isBad ? "text-red-500" : "text-green-500"}`}>
              {isBad ? "Why this hurts metrics" : "What the fix does"}
            </p>
            <p className="text-sm text-gray-200 leading-relaxed">{why.headline}</p>
            <ul className="flex flex-col gap-2">
              {why.points.map((p, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-400">
                  <span className={`mt-0.5 shrink-0 font-bold ${isBad ? "text-red-500" : "text-green-500"}`}>
                    {isBad ? "✗" : "✓"}
                  </span>
                  {p.text}
                </li>
              ))}
            </ul>
          </div>

          {/* Profiling guide */}
          <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-5 flex flex-col gap-3">
            <p className="text-xs font-mono text-gray-500 uppercase tracking-wider">
              How to measure — {tool.name}
            </p>
            <ol className="flex flex-col gap-2">
              {tool.steps.map((s, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-gray-400">
                  <span className="shrink-0 w-5 h-5 rounded-full bg-gray-800 text-xs flex items-center justify-center font-mono text-gray-500">
                    {i + 1}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
            <div className="rounded-lg bg-gray-800/60 px-3 py-2.5">
              <p className="text-xs text-gray-500 mb-1">
                {isBad ? "You should see:" : "Compared to bad:"}
              </p>
              <p className="text-sm text-gray-300 leading-snug">
                {isBad ? tool.lookFor.bad : tool.lookFor.good}
              </p>
            </div>
          </div>
        </div>

        {/* Live Vitals for this page */}
        <section className="rounded-xl border border-blue-900/40 bg-blue-950/10 p-5">
          <p className="text-xs font-mono text-blue-400 uppercase tracking-wider mb-4">
            Live Core Web Vitals — this page
          </p>
          <VitalsDashboard />
        </section>

        {/* Demo */}
        <section className="rounded-xl border border-gray-800 bg-gray-900/40 p-6">
          <p className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-5">Demo</p>
          {children}
        </section>

        {/* Resources */}
        {resources && resources.length > 0 && (
          <section className="rounded-xl border border-gray-800 bg-gray-900/30 p-5 flex flex-col gap-3">
            <p className="text-xs font-mono text-gray-500 uppercase tracking-wider">Further Reading</p>
            <div className="flex flex-wrap gap-2">
              {resources.map((r) => (
                <a key={r.href} href={r.href} target="_blank" rel="noopener noreferrer"
                  className="text-xs px-3 py-1.5 rounded-lg border border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white transition-colors">
                  {r.label} ↗
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
