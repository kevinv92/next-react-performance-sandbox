"use client";

import Link from "next/link";
import { VitalsDashboard } from "@/components/VitalsMonitor";
import { useState } from "react";

const METRIC_DETAILS = [
  {
    key: "ttfb",
    name: "TTFB — Time to First Byte",
    thresholds: { good: "< 800ms", needs: "800ms – 1800ms", poor: "> 1800ms" },
    pipeline: "Network stage",
    description: "Measures the time from when the browser starts requesting the page to when it receives the first byte of the HTML response. Captures DNS lookup, TCP handshake, TLS negotiation, and server processing time.",
    causes: [
      "Slow server-side rendering (SSR) or database queries",
      "No CDN — requests travel the full geographic distance to origin",
      "Cold starts on serverless/edge functions",
      "Uncompressed responses (missing gzip/brotli)",
    ],
    fixes: [
      "Cache static pages at the CDN edge",
      "Use ISR (Incremental Static Regeneration) in Next.js for semi-dynamic pages",
      "Add Server-Timing headers to diagnose where server time is spent",
      "Database query optimization, connection pooling",
    ],
    howMeasured: "Navigation Timing API: responseStart - requestStart",
    resources: [
      { label: "TTFB (web.dev)", href: "https://web.dev/articles/ttfb" },
      { label: "Optimize TTFB", href: "https://web.dev/articles/optimize-ttfb" },
    ],
  },
  {
    key: "fcp",
    name: "FCP — First Contentful Paint",
    thresholds: { good: "< 1800ms", needs: "1800ms – 3000ms", poor: "> 3000ms" },
    pipeline: "Paint stage",
    description: "The time from page load start until the first text or image is painted on screen. A low FCP tells the user their request is working and the page is loading.",
    causes: [
      "Render-blocking <script> or <link rel='stylesheet'> in <head>",
      "Expensive synchronous JS running at module scope before React renders",
      "Slow TTFB (can't paint until you have HTML)",
      "Web fonts blocking text rendering (FOIT)",
    ],
    fixes: [
      "Add defer or async to non-critical scripts",
      "Inline critical CSS for above-fold content",
      "Use font-display: swap to avoid invisible text while fonts load",
      "Reduce or eliminate module-level JS execution",
    ],
    howMeasured: "PerformanceObserver: type 'paint', entry name 'first-contentful-paint'",
    resources: [
      { label: "FCP (web.dev)", href: "https://web.dev/articles/fcp" },
      { label: "Optimize FCP", href: "https://web.dev/articles/optimize-fcp" },
    ],
  },
  {
    key: "lcp",
    name: "LCP — Largest Contentful Paint",
    thresholds: { good: "< 2500ms", needs: "2500ms – 4000ms", poor: "> 4000ms" },
    pipeline: "Composite stage",
    description: "The time until the largest above-fold element (image, video, or text block) finishes rendering. This is the primary measure of perceived load speed — it tells you when the main content is usable.",
    causes: [
      "Hero image without priority preload — discovered late in HTML parsing",
      "Large unoptimized image files (no WebP/AVIF, no sizing)",
      "Slow TTFB delays everything downstream",
      "Client-side rendering with large JS bundles — LCP element doesn't exist until JS runs",
    ],
    fixes: [
      "next/image with priority={true} on the hero image",
      "Serve images in WebP/AVIF format",
      "Use Server-Side Rendering or SSG so LCP element is in initial HTML",
      "<link rel='preload'> for critical hero images",
    ],
    howMeasured: "PerformanceObserver: type 'largest-contentful-paint' (keeps updating until user interaction)",
    resources: [
      { label: "LCP (web.dev)", href: "https://web.dev/articles/lcp" },
      { label: "Optimize LCP", href: "https://web.dev/articles/optimize-lcp" },
    ],
  },
  {
    key: "cls",
    name: "CLS — Cumulative Layout Shift",
    thresholds: { good: "< 0.1", needs: "0.1 – 0.25", poor: "> 0.25" },
    pipeline: "Layout stage",
    description: "A score (not a time) that accumulates every time content unexpectedly shifts position. Calculated as: impact fraction × distance fraction for each shift. A score of 0 means no shifts. Higher is worse.",
    causes: [
      "Images or iframes without explicit width/height (browser can't reserve space)",
      "Dynamically injected content (banners, ads, cookie notices) above existing content",
      "Web fonts swapping in and changing text metrics",
      "Animations using top/left properties instead of transform",
    ],
    fixes: [
      "Always set width and height on <img> and <iframe> elements",
      "Reserve space for dynamic content with min-height or aspect-ratio",
      "Use CSS transform for animations (doesn't trigger layout)",
      "Use font-display: optional to avoid font-swap shifts",
    ],
    howMeasured: "PerformanceObserver: type 'layout-shift', accumulate entries where !hadRecentInput",
    resources: [
      { label: "CLS (web.dev)", href: "https://web.dev/articles/cls" },
      { label: "Avoid layout shifts", href: "https://web.dev/articles/avoid-large-layout-shifts" },
    ],
  },
  {
    key: "inp",
    name: "INP — Interaction to Next Paint",
    thresholds: { good: "< 200ms", needs: "200ms – 500ms", poor: "> 500ms" },
    pipeline: "All stages (main thread)",
    description: "Measures the worst-case delay from a user interaction (click, keypress, tap) to the next frame being painted. Replaced FID (First Input Delay) in 2024 as a Core Web Vital. Interact with the page to generate an INP reading.",
    causes: [
      "Long tasks on the main thread blocking input processing",
      "Heavy event handlers that do expensive synchronous work",
      "Expensive React re-renders triggered by interactions",
      "Third-party scripts running during user interactions",
    ],
    fixes: [
      "Break long tasks into smaller chunks using setTimeout/scheduler.postTask",
      "Move CPU-intensive work to Web Workers",
      "Memoize expensive React components and callbacks",
      "Debounce or throttle frequent event handlers",
    ],
    howMeasured: "PerformanceObserver: type 'event', track max duration with interactionId set",
    resources: [
      { label: "INP (web.dev)", href: "https://web.dev/articles/inp" },
      { label: "Optimize INP", href: "https://web.dev/articles/optimize-inp" },
      { label: "Long Tasks API", href: "https://web.dev/articles/long-tasks-devtools" },
    ],
  },
];

function InteractionSpammer() {
  const [count, setCount] = useState(0);
  const [typed, setTyped] = useState("");

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-gray-500">Interact below to generate an INP reading in the dashboard above:</p>
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => setCount((c) => c + 1)}
          className="px-4 py-2 rounded-lg bg-blue-950 border border-blue-900 text-blue-300 text-sm hover:bg-blue-900 transition-colors"
        >
          Click me ({count})
        </button>
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          placeholder="Type here to test keyboard INP…"
          className="flex-1 min-w-48 px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-gray-200 text-sm placeholder-gray-600 focus:outline-none focus:border-blue-600"
        />
      </div>
    </div>
  );
}

export default function MetricsPage() {
  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-5xl mx-auto px-4 py-12 flex flex-col gap-10">

        <header className="flex flex-col gap-3">
          <Link href="/" className="text-xs text-gray-500 hover:text-gray-300">← Back to home</Link>
          <h1 className="text-4xl font-bold tracking-tight">Core Web Vitals</h1>
          <p className="text-lg text-gray-400 max-w-2xl">
            Live measurements for this page, plus a deep dive into what each metric
            measures, what causes it to be slow, and how to fix it.
          </p>
        </header>

        {/* Live dashboard */}
        <section className="rounded-xl border border-blue-900/40 bg-blue-950/10 p-5 flex flex-col gap-5">
          <p className="text-xs font-mono text-blue-400 uppercase tracking-wider">
            Live measurements — this page
          </p>
          <VitalsDashboard />
          <InteractionSpammer />
          <p className="text-xs text-gray-600">
            Values update as the browser reports them. LCP updates until you interact with the page.
            INP requires at least one interaction.
          </p>
        </section>

        {/* Per-metric deep dives */}
        {METRIC_DETAILS.map((m) => (
          <section key={m.key} className="rounded-xl border border-gray-800 bg-gray-900/30 p-6 flex flex-col gap-5">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-gray-800 border border-gray-700 text-gray-400">
                  {m.pipeline}
                </span>
              </div>
              <h2 className="text-xl font-bold">{m.name}</h2>
              <p className="text-sm text-gray-400 mt-2 leading-relaxed">{m.description}</p>
            </div>

            {/* Thresholds */}
            <div className="grid grid-cols-3 gap-3 text-center text-xs font-mono">
              <div className="rounded-lg bg-green-950/40 border border-green-900/50 px-3 py-2.5">
                <p className="text-green-400 font-bold">Good</p>
                <p className="text-green-300 mt-0.5">{m.thresholds.good}</p>
              </div>
              <div className="rounded-lg bg-yellow-950/40 border border-yellow-900/50 px-3 py-2.5">
                <p className="text-yellow-400 font-bold">Needs work</p>
                <p className="text-yellow-300 mt-0.5">{m.thresholds.needs}</p>
              </div>
              <div className="rounded-lg bg-red-950/40 border border-red-900/50 px-3 py-2.5">
                <p className="text-red-400 font-bold">Poor</p>
                <p className="text-red-300 mt-0.5">{m.thresholds.poor}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-red-400 mb-2">Common causes</p>
                <ul className="flex flex-col gap-1.5">
                  {m.causes.map((c, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-400">
                      <span className="text-red-500 shrink-0 font-bold mt-0.5">✗</span>
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-green-400 mb-2">How to fix</p>
                <ul className="flex flex-col gap-1.5">
                  {m.fixes.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-400">
                      <span className="text-green-500 shrink-0 font-bold mt-0.5">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-lg bg-gray-800/60 px-4 py-3">
              <p className="text-xs font-mono text-gray-500 mb-1">How it&apos;s measured in JS:</p>
              <p className="text-sm text-gray-300 font-mono">{m.howMeasured}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {m.resources.map((r) => (
                <a key={r.href} href={r.href} target="_blank" rel="noopener noreferrer"
                  className="text-xs px-3 py-1.5 rounded-lg border border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white transition-colors">
                  {r.label} ↗
                </a>
              ))}
            </div>
          </section>
        ))}

        {/* General resources */}
        <section className="rounded-xl border border-gray-800 bg-gray-900/30 p-5 flex flex-col gap-3">
          <p className="text-xs font-mono text-gray-500 uppercase tracking-wider">Further reading</p>
          <div className="flex flex-wrap gap-2">
            {[
              { label: "Core Web Vitals (web.dev)", href: "https://web.dev/articles/vitals" },
              { label: "web-vitals npm package", href: "https://github.com/GoogleChrome/web-vitals" },
              { label: "Lighthouse CI", href: "https://github.com/GoogleChrome/lighthouse-ci" },
              { label: "PageSpeed Insights", href: "https://pagespeed.web.dev/" },
              { label: "Chrome User Experience Report", href: "https://developer.chrome.com/docs/crux/" },
              { label: "Search Console CWV report", href: "https://search.google.com/search-console/" },
            ].map((r) => (
              <a key={r.href} href={r.href} target="_blank" rel="noopener noreferrer"
                className="text-xs px-3 py-1.5 rounded-lg border border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white transition-colors">
                {r.label} ↗
              </a>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
