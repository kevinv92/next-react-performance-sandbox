"use client";

import { useEffect, useState } from "react";

export interface Vitals {
  ttfb: number | null;   // ms
  fcp: number | null;    // ms
  lcp: number | null;    // ms
  cls: number | null;    // score (0–1+)
  inp: number | null;    // ms
}

/**
 * Measures Core Web Vitals for the current page using PerformanceObserver and
 * the Navigation Timing API. All values update live as the browser reports them.
 *
 * Refs:
 *  TTFB  https://web.dev/articles/ttfb
 *  FCP   https://web.dev/articles/fcp
 *  LCP   https://web.dev/articles/lcp
 *  CLS   https://web.dev/articles/cls
 *  INP   https://web.dev/articles/inp
 */
export function useWebVitals(): Vitals {
  const [vitals, setVitals] = useState<Vitals>({
    ttfb: null, fcp: null, lcp: null, cls: null, inp: null,
  });

  useEffect(() => {
    // ── TTFB (Navigation Timing Level 2) ─────────────────────────────────────
    // Navigation entries are already buffered by the time the component mounts.
    // We queue the state update as a microtask to avoid calling setState
    // synchronously inside the effect body (which can cascade renders).
    const [nav] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (nav) {
      const ttfb = Math.round(nav.responseStart - nav.requestStart);
      queueMicrotask(() => setVitals((v) => ({ ...v, ttfb })));
    }

    // ── FCP (first-contentful-paint paint entry) ──────────────────────────────
    const fcpObs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name === "first-contentful-paint") {
          setVitals((v) => ({ ...v, fcp: Math.round(entry.startTime) }));
        }
      }
    });
    try { fcpObs.observe({ type: "paint", buffered: true }); } catch { /* unsupported */ }

    // ── LCP (largest-contentful-paint) ────────────────────────────────────────
    // LCP keeps updating until the user interacts or the page is backgrounded,
    // so we take the most recent entry.
    const lcpObs = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1] as PerformanceEntry & { startTime: number };
      setVitals((v) => ({ ...v, lcp: Math.round(last.startTime) }));
    });
    try { lcpObs.observe({ type: "largest-contentful-paint", buffered: true }); } catch { /* unsupported */ }

    // ── CLS (layout-shift) ────────────────────────────────────────────────────
    // Sum shifts that weren't caused by recent user input.
    let clsTotal = 0;
    const clsObs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { value: number; hadRecentInput: boolean };
        if (!shift.hadRecentInput) {
          clsTotal += shift.value;
          setVitals((v) => ({ ...v, cls: Math.round(clsTotal * 1000) / 1000 }));
        }
      }
    });
    try { clsObs.observe({ type: "layout-shift", buffered: true }); } catch { /* unsupported */ }

    // ── INP (event — Interaction to Next Paint) ────────────────────────────────
    // Track the longest interaction duration seen so far.
    let maxInp = 0;
    const inpObs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const evt = entry as PerformanceEntry & { duration: number; interactionId?: number };
        if (evt.interactionId && evt.duration > maxInp) {
          maxInp = evt.duration;
          setVitals((v) => ({ ...v, inp: Math.round(maxInp) }));
        }
      }
    });
    try {
      inpObs.observe({ type: "event", buffered: true, durationThreshold: 16 } as PerformanceObserverInit);
    } catch { /* unsupported */ }

    return () => {
      fcpObs.disconnect();
      lcpObs.disconnect();
      clsObs.disconnect();
      inpObs.disconnect();
    };
  }, []);

  return vitals;
}

// ── Threshold definitions (Google's CWV thresholds) ──────────────────────────

type ThresholdKey = "ttfb" | "fcp" | "lcp" | "cls" | "inp";

const THRESHOLDS: Record<ThresholdKey, { good: number; poor: number; unit: string }> = {
  ttfb: { good: 800,  poor: 1800, unit: "ms" },
  fcp:  { good: 1800, poor: 3000, unit: "ms" },
  lcp:  { good: 2500, poor: 4000, unit: "ms" },
  cls:  { good: 0.1,  poor: 0.25, unit: "" },
  inp:  { good: 200,  poor: 500,  unit: "ms" },
};

function rating(key: ThresholdKey, value: number): "good" | "needs-improvement" | "poor" {
  const t = THRESHOLDS[key];
  if (value <= t.good) return "good";
  if (value <= t.poor) return "needs-improvement";
  return "poor";
}

const RATING_STYLES = {
  good:               "bg-green-950 border-green-800 text-green-400",
  "needs-improvement":"bg-yellow-950 border-yellow-800 text-yellow-400",
  poor:               "bg-red-950 border-red-800 text-red-400",
  pending:            "bg-gray-900 border-gray-700 text-gray-500",
};

const RATING_LABELS = {
  good: "Good",
  "needs-improvement": "Needs work",
  poor: "Poor",
};

interface VitalCardProps {
  label: string;
  metricKey: ThresholdKey;
  value: number | null;
  description: string;
  docsHref: string;
}

export function VitalCard({ label, metricKey, value, description, docsHref }: VitalCardProps) {
  const t = THRESHOLDS[metricKey];
  const r = value !== null ? rating(metricKey, value) : null;
  const styles = r ? RATING_STYLES[r] : RATING_STYLES.pending;

  return (
    <div className={`rounded-xl border p-4 flex flex-col gap-2 ${styles}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider opacity-70">{label}</p>
          <p className="text-2xl font-mono font-bold mt-1">
            {value !== null ? `${value}${t.unit}` : "—"}
          </p>
        </div>
        {r && (
          <span className="text-xs px-2 py-0.5 rounded border border-current opacity-70 shrink-0">
            {RATING_LABELS[r]}
          </span>
        )}
      </div>
      <p className="text-xs opacity-60 leading-relaxed">{description}</p>
      <div className="text-xs opacity-50 font-mono mt-auto">
        good &lt;{t.good}{t.unit} · poor &gt;{t.poor}{t.unit}
      </div>
      <a href={docsHref} target="_blank" rel="noopener noreferrer"
        className="text-xs underline underline-offset-2 opacity-50 hover:opacity-80">
        web.dev →
      </a>
    </div>
  );
}

/** Full dashboard — drop this anywhere to get live vitals for the current page. */
export function VitalsDashboard() {
  const vitals = useWebVitals();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      <VitalCard
        label="TTFB"
        metricKey="ttfb"
        value={vitals.ttfb}
        description="Time to First Byte. Server processing + network RTT."
        docsHref="https://web.dev/articles/ttfb"
      />
      <VitalCard
        label="FCP"
        metricKey="fcp"
        value={vitals.fcp}
        description="First Contentful Paint. First text or image pixel on screen."
        docsHref="https://web.dev/articles/fcp"
      />
      <VitalCard
        label="LCP"
        metricKey="lcp"
        value={vitals.lcp}
        description="Largest Contentful Paint. Largest above-fold element rendered."
        docsHref="https://web.dev/articles/lcp"
      />
      <VitalCard
        label="CLS"
        metricKey="cls"
        value={vitals.cls}
        description="Cumulative Layout Shift. Sum of unexpected layout shifts."
        docsHref="https://web.dev/articles/cls"
      />
      <VitalCard
        label="INP"
        metricKey="inp"
        value={vitals.inp}
        description="Interaction to Next Paint. Worst-case input delay. Interact to measure."
        docsHref="https://web.dev/articles/inp"
      />
    </div>
  );
}
