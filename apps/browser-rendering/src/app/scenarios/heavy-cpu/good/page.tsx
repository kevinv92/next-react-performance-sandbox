"use client";

import { useState, useEffect, useRef } from "react";
import { ScenarioShell } from "@/components/ScenarioShell";

// ── Helper: same expensive work as the bad version ───────────────────────────
function expensiveWork(seed: number): number {
  let result = 0;
  for (let i = 0; i < 20_000_000; i++) {
    result = (result + i * seed) % 999983;
  }
  return result;
}
// Notice: NO module-level execution. The function is defined but not called
// until the user triggers it, and even then it runs off the critical path.

export default function HeavyCpuGoodPage() {
  const [clicks, setClicks] = useState(0);
  const [result, setResult] = useState<number | null>(null);
  const [computeMs, setComputeMs] = useState<number | null>(null);
  const [isComputing, setIsComputing] = useState(false);
  const [fcpPainted, setFcpPainted] = useState(false);
  const workerRef = useRef<Worker | null>(null);

  // Strategy 1: detect FCP to show that the page painted before any heavy work
  useEffect(() => {
    const obs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name === "first-contentful-paint") {
          setFcpPainted(true);
        }
      }
    });
    try { obs.observe({ type: "paint", buffered: true }); } catch { /* unsupported */ }
    return () => obs.disconnect();
  }, []);

  // Strategy 2: use a Web Worker so heavy CPU work runs off the main thread
  useEffect(() => {
    // Inline Worker via Blob — avoids needing a separate worker file
    const workerCode = `
      self.onmessage = function(e) {
        const seed = e.data;
        let result = 0;
        for (let i = 0; i < 20_000_000; i++) {
          result = (result + i * seed) % 999983;
        }
        self.postMessage(result);
      };
    `;
    const blob = new Blob([workerCode], { type: "application/javascript" });
    workerRef.current = new Worker(URL.createObjectURL(blob));

    workerRef.current.onmessage = (e: MessageEvent<number>) => {
      setResult(e.data);
      setIsComputing(false);
    };

    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  function handleClick() {
    if (isComputing) return;
    setIsComputing(true);
    setClicks((c) => c + 1);
    const start = performance.now();

    if (workerRef.current) {
      // Off-main-thread: worker handles computation, UI stays responsive
      workerRef.current.onmessage = (e: MessageEvent<number>) => {
        setComputeMs(Math.round(performance.now() - start));
        setResult(e.data);
        setIsComputing(false);
      };
      workerRef.current.postMessage(clicks + 1);
    } else {
      // Fallback: requestIdleCallback defers work until browser is idle
      requestIdleCallback(() => {
        const t = performance.now();
        const r = expensiveWork(clicks + 1);
        setComputeMs(Math.round(performance.now() - t));
        setResult(r);
        setIsComputing(false);
      });
    }
  }

  return (
    <ScenarioShell
      title="Heavy CPU — Good"
      variant="good"
      slug="heavy-cpu"
      why={{
        headline: "Remove all module-level execution and move CPU-intensive work off the main thread with a Web Worker.",
        points: [
          { text: "No code runs at module scope — the browser parses the bundle and starts rendering immediately." },
          { text: "FCP fires before any heavy computation begins. Users see content, not a blank screen." },
          { text: "The Web Worker runs on a separate OS thread — the main thread stays free to respond to input." },
          { text: "Clicking the button no longer freezes the UI. INP stays low even when computing." },
          { text: "When a Worker isn't applicable (e.g., DOM-touching work), requestIdleCallback defers to browser idle time." },
        ],
      }}
      tool={{
        name: "Chrome Performance Tab",
        steps: [
          "Open DevTools → Performance tab.",
          "Set CPU throttle to 4× and check 'Screenshots'.",
          "Record → hard-reload. Compare the Main thread flame chart with the bad version.",
          "Notice: no Long Task blocking the initial paint. FCP marker appears early.",
          "Click 'Run computation' during recording. Watch the Workers section — you'll see the flame chart appear there instead of Main.",
          "Check INP by clicking the button and observing the interaction event is < 50ms on the main thread.",
        ],
        lookFor: {
          bad: "Long Tasks on Main thread before FCP, and more Long Tasks on every click.",
          good: "No long tasks on main thread. FCP fires near navigation start. Computation appears in the Workers flame chart. Interactions stay responsive.",
        },
      }}
      resources={[
        { label: "Web Workers (MDN)", href: "https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers" },
        { label: "requestIdleCallback (MDN)", href: "https://developer.mozilla.org/en-US/docs/Web/API/Window/requestIdleCallback" },
        { label: "Off main thread with workers (web.dev)", href: "https://web.dev/articles/off-main-thread" },
        { label: "Long Tasks API", href: "https://web.dev/articles/long-tasks-devtools" },
        { label: "Optimize INP", href: "https://web.dev/articles/optimize-inp" },
      ]}
    >
      <div className="flex flex-col gap-6">

        {/* FCP proof */}
        <div className="rounded-xl border border-green-900/60 bg-green-950/20 p-5">
          <p className="text-xs font-mono text-green-400 uppercase tracking-wider mb-3">
            Page load — no blocking work
          </p>
          <div className="flex flex-wrap gap-6 items-center">
            <div className="text-center">
              <div className={`text-3xl font-mono font-bold ${fcpPainted ? "text-green-400" : "text-gray-600"}`}>
                {fcpPainted ? "✓ Painted" : "Waiting…"}
              </div>
              <p className="text-xs text-gray-500 mt-1">FCP fired</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-mono font-bold text-green-300">0ms</p>
              <p className="text-xs text-gray-500 mt-1">module-load block</p>
            </div>
          </div>
          <div className="mt-4 rounded-lg bg-gray-900/60 px-4 py-3">
            <p className="text-xs font-mono text-gray-500 mb-1">Module scope (nothing executed):</p>
            <pre className="text-xs text-green-300 overflow-x-auto">{`// Only defines the function — does NOT call it
function expensiveWork(seed: number): number { ... }
// No module-level invocation = no blocking before FCP`}</pre>
          </div>
        </div>

        {/* Web Worker demo */}
        <div className="rounded-xl border border-blue-900/60 bg-blue-950/20 p-5">
          <p className="text-xs font-mono text-blue-400 uppercase tracking-wider mb-3">
            Off-main-thread computation via Web Worker
          </p>
          <div className="flex flex-wrap gap-6 items-center">
            <div className="text-center">
              <p className="text-3xl font-mono font-bold text-blue-400">{clicks}</p>
              <p className="text-xs text-gray-500 mt-1">computations run</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-mono font-bold text-blue-300">
                {computeMs !== null ? `${computeMs}ms` : "—"}
              </p>
              <p className="text-xs text-gray-500 mt-1">worker compute time</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-mono font-bold text-blue-200">
                {result !== null ? result : "—"}
              </p>
              <p className="text-xs text-gray-500 mt-1">result</p>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-4">
            <button
              onClick={handleClick}
              disabled={isComputing}
              className="px-5 py-2.5 rounded-lg bg-blue-900 hover:bg-blue-800 disabled:opacity-50 border border-blue-700 text-blue-200 text-sm font-medium transition-colors"
            >
              {isComputing ? "Computing in worker…" : "Run computation (off main thread)"}
            </button>
            {isComputing && (
              <p className="text-xs text-gray-500">UI stays responsive — try scrolling or typing.</p>
            )}
          </div>

          <div className="mt-4 rounded-lg bg-gray-900/60 px-4 py-3">
            <p className="text-xs font-mono text-gray-500 mb-1">How the Worker pattern works:</p>
            <pre className="text-xs text-blue-300 overflow-x-auto">{`// Worker runs on a separate OS thread
const worker = new Worker(blobURL);
worker.postMessage(seed);            // send data
worker.onmessage = (e) => {          // receive result
  setResult(e.data);                 // update UI
  setIsComputing(false);
};
// Main thread is FREE while worker computes`}</pre>
          </div>
        </div>

        {/* requestIdleCallback fallback explanation */}
        <div className="rounded-xl border border-gray-800 bg-gray-900/30 p-5">
          <p className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-3">
            Alternative: requestIdleCallback
          </p>
          <p className="text-sm text-gray-400 mb-3">
            When work must stay on the main thread (e.g., it touches the DOM), defer it until the browser is idle:
          </p>
          <div className="rounded-lg bg-gray-800/60 px-4 py-3">
            <pre className="text-xs text-gray-300 overflow-x-auto">{`// Browser calls this when the main thread has spare capacity
requestIdleCallback((deadline) => {
  while (deadline.timeRemaining() > 0 && hasWork()) {
    processChunk();   // do work in small chunks
  }
  if (hasWork()) requestIdleCallback(continueWork);
});`}</pre>
          </div>
          <p className="text-xs text-gray-500 mt-3">
            Workers are better for pure computation (no DOM access). Use{" "}
            <code className="text-gray-400">requestIdleCallback</code> or chunked{" "}
            <code className="text-gray-400">setTimeout</code> for DOM-adjacent work.
          </p>
        </div>
      </div>
    </ScenarioShell>
  );
}
