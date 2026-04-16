"use client";

import { useState } from "react";
import { ScenarioShell } from "@/components/ScenarioShell";

// ─── MODULE-LEVEL BLOCK ───────────────────────────────────────────────────────
// This runs synchronously when the JS bundle is parsed and executed —
// BEFORE React even starts rendering. The browser cannot paint anything
// until this finishes. This directly delays FCP and LCP.
function heavyFib(n: number): number {
  if (n <= 1) return n;
  return heavyFib(n - 1) + heavyFib(n - 2);
}

// Runs at module evaluation time on the client. typeof window guard prevents
// running during SSR (which would slow the server). suppressHydrationWarning
// is applied to JSX elements showing these values because server renders 0
// and the client renders actual measured values — intentional mismatch.
const MODULE_START = typeof performance !== "undefined" ? performance.now() : 0;
const MODULE_RESULT = typeof window !== "undefined" ? heavyFib(40) : 0;
const MODULE_BLOCK_MS =
  typeof performance !== "undefined" ? Math.round(performance.now() - MODULE_START) : 0;
// ─────────────────────────────────────────────────────────────────────────────

// Expensive work called synchronously inside the event handler.
// This blocks the main thread from responding to the browser's paint request —
// the UI visually freezes until it completes (bad INP).
function expensiveWork(seed: number): number {
  let result = 0;
  for (let i = 0; i < 20_000_000; i++) {
    result = (result + i * seed) % 999983;
  }
  return result;
}

export default function HeavyCpuBadPage() {
  const [clicks, setClicks] = useState(0);
  const [lastMs, setLastMs] = useState<number | null>(null);
  const [lastResult, setLastResult] = useState(0);

  function handleClick() {
    const start = performance.now();
    // Synchronous heavy work in the event handler blocks the main thread.
    // The browser queues a paint after the click but cannot execute it
    // until this returns — this directly degrades INP.
    const result = expensiveWork(clicks + 1);
    const elapsed = Math.round(performance.now() - start);
    setClicks((c) => c + 1);
    setLastMs(elapsed);
    setLastResult(result);
  }

  return (
    <ScenarioShell
      title="Heavy CPU — Bad"
      variant="bad"
      slug="heavy-cpu"
      why={{
        headline: "Synchronous CPU work at module-load time and in event handlers blocks the main thread, delaying FCP and degrading INP.",
        points: [
          { text: "Module-level fib(40) runs before React hydrates — browser can't paint anything until it finishes." },
          { text: "FCP and LCP are delayed by the module-load block. Users see a blank screen for the full duration." },
          { text: "Expensive synchronous work in event handlers blocks the browser from painting the interaction response." },
          { text: "Each button click produces a Long Task > 50ms — this is measured as bad INP." },
          { text: "Long Tasks in Chrome Performance show solid red blocks on the main thread row." },
        ],
      }}
      tool={{
        name: "Chrome Performance Tab",
        steps: [
          "Open DevTools → Performance tab.",
          "Check 'Screenshots' and set CPU throttle to 4× or 6×.",
          "Click the record button, then hard-reload (Cmd+Shift+R / Ctrl+Shift+R).",
          "Stop after the page paints. Look at the Main thread flame chart.",
          "Find the solid red/orange Long Task bar near the top — that is fib(40) blocking paint.",
          "Click a Long Task to see the JS call stack — it shows 'heavyFib' recursing deeply.",
          "Now click 'Trigger interaction' in the demo and stop recording to see the INP Long Task.",
        ],
        lookFor: {
          bad: "Long Tasks > 50ms on page load (200–500ms on 4× throttle). FCP fires AFTER the long task ends. Each button click adds another long task in the interaction timeline.",
          good: "No long tasks on module load. FCP fires near navigation start. Interactions stay < 50ms.",
        },
      }}
      resources={[
        { label: "Long Tasks API (web.dev)", href: "https://web.dev/articles/long-tasks-devtools" },
        { label: "Optimize FCP (web.dev)", href: "https://web.dev/articles/fcp" },
        { label: "INP — Interaction to Next Paint", href: "https://web.dev/articles/inp" },
        { label: "Chrome Performance tab walkthrough", href: "https://developer.chrome.com/docs/devtools/performance/" },
        { label: "Main thread work breakdown", href: "https://developer.chrome.com/docs/lighthouse/performance/mainthread-work-breakdown/" },
      ]}
    >
      <div className="flex flex-col gap-6">

        {/* Module-load block */}
        <div className="rounded-xl border border-red-900/60 bg-red-950/20 p-5">
          <p className="text-xs font-mono text-red-400 uppercase tracking-wider mb-3">
            Module-load block (ran before first paint)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-center">
            <div>
              {/* suppressHydrationWarning: server = 0ms, client = actual blocking time */}
              <p suppressHydrationWarning className="text-3xl font-mono font-bold text-red-400">
                {MODULE_BLOCK_MS}ms
              </p>
              <p className="text-xs text-gray-500 mt-1">main thread blocked</p>
            </div>
            <div>
              <p className="text-3xl font-mono font-bold text-red-300">fib(40)</p>
              <p className="text-xs text-gray-500 mt-1">recursive fibonacci</p>
            </div>
            <div>
              {/* suppressHydrationWarning: server = 0, client = 102334155 */}
              <p suppressHydrationWarning className="text-3xl font-mono font-bold text-red-200">
                {MODULE_RESULT.toLocaleString()}
              </p>
              <p className="text-xs text-gray-500 mt-1">result (expected: 102,334,155)</p>
            </div>
          </div>
          <div className="mt-4 rounded-lg bg-gray-900/60 px-4 py-3">
            <p className="text-xs font-mono text-gray-500 mb-1">Code at module scope — runs before React:</p>
            <pre className="text-xs text-red-300 overflow-x-auto">{`// ← Runs when the browser first executes this JS file
const MODULE_RESULT = heavyFib(40);  // blocks for 100–500ms`}</pre>
          </div>
        </div>

        {/* Interaction blocking */}
        <div className="rounded-xl border border-orange-900/60 bg-orange-950/20 p-5">
          <p className="text-xs font-mono text-orange-400 uppercase tracking-wider mb-3">
            Synchronous event handler (degrades INP)
          </p>
          <div className="flex flex-wrap gap-6 items-center">
            <div className="text-center">
              <p className="text-3xl font-mono font-bold text-orange-400">
                {lastMs !== null ? `${lastMs}ms` : "—"}
              </p>
              <p className="text-xs text-gray-500 mt-1">last click blocked main thread</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-mono font-bold text-orange-300">{clicks}</p>
              <p className="text-xs text-gray-500 mt-1">interactions so far</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-mono font-bold text-orange-200">{lastResult || "—"}</p>
              <p className="text-xs text-gray-500 mt-1">computed result</p>
            </div>
          </div>

          <button
            onClick={handleClick}
            className="mt-4 px-5 py-2.5 rounded-lg bg-red-900 hover:bg-red-800 border border-red-700 text-red-200 text-sm font-medium transition-colors"
          >
            Trigger interaction — feel the freeze
          </button>

          <div className="mt-4 rounded-lg bg-gray-900/60 px-4 py-3">
            <p className="text-xs font-mono text-gray-500 mb-1">What the event handler does:</p>
            <pre className="text-xs text-orange-300 overflow-x-auto">{`function handleClick() {
  // Synchronous heavy work — blocks the main thread
  // Browser cannot paint the interaction response until this returns
  const result = expensiveWork(seed);  // ← 20–80ms
  setState(result);
  // INP = time from click to next paint ≈ compute time + React render time
}`}</pre>
          </div>
        </div>

        {/* DevTools guide */}
        <div className="rounded-xl border border-gray-800 bg-gray-900/30 p-5">
          <p className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-3">
            What you&apos;ll see in Chrome Performance
          </p>
          <div className="flex flex-col gap-3">
            {[
              { color: "bg-red-500", label: "Long Task on load (> 50ms)", detail: "Solid red bar on Main thread — fib(40) running before React hydrates" },
              { color: "bg-yellow-400", label: "FCP fires late", detail: "First Contentful Paint marker appears AFTER the long task completes" },
              { color: "bg-orange-400", label: "Long Task on click", detail: "Each button click shows a > 50ms processing block in the interaction timeline" },
              { color: "bg-blue-400", label: "INP spike", detail: "The worst-case interaction delay — click to paint takes 20–80ms+ on fast CPUs, 200ms+ with 4× throttle" },
            ].map((item) => (
              <div key={item.label} className="flex items-start gap-3">
                <div className={`w-3 h-3 rounded-sm mt-0.5 shrink-0 ${item.color}`} />
                <div>
                  <p className="text-sm font-medium text-gray-300">{item.label}</p>
                  <p className="text-xs text-gray-500">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ScenarioShell>
  );
}
