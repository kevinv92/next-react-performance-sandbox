import Link from "next/link";

const PIPELINE = [
  {
    phase: "1. Network",
    color: "text-purple-400 border-purple-800 bg-purple-950/20",
    badgeColor: "bg-purple-950 border-purple-700 text-purple-300",
    metric: "TTFB",
    what: "DNS lookup, TCP handshake, TLS negotiation, then the browser sends an HTTP request. The server processes the request and streams back the response.",
    bottlenecks: [
      "Slow server (unoptimized DB queries, cold serverless starts)",
      "High geographic distance (no CDN)",
      "No HTTP/2 — 6-connection limit forces serial requests",
      "Large uncompressed responses (missing gzip/brotli)",
    ],
    fixes: [
      "CDN + edge caching for static assets",
      "Server-Timing header to diagnose server vs network time",
      "HTTP/2 or HTTP/3 for multiplexing",
      "Brotli/gzip compression",
    ],
    devtools: "Network tab → first HTML document request → Timing subtab → TTFB row",
    resources: [
      { label: "Time to First Byte (TTFB)", href: "https://web.dev/articles/ttfb" },
      { label: "Server-Timing header (MDN)", href: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Server-Timing" },
    ],
  },
  {
    phase: "2. HTML Parsing",
    color: "text-blue-400 border-blue-800 bg-blue-950/20",
    badgeColor: "bg-blue-950 border-blue-700 text-blue-300",
    metric: "FCP start",
    what: "The HTML parser converts bytes into tokens, then DOM nodes. The browser streams the response — it doesn't wait for the full document. A preload scanner runs ahead of the parser to discover resources early.",
    bottlenecks: [
      "Render-blocking <script> tags in <head> — parser pauses until the script downloads and executes",
      "Large synchronous JS at module scope delays React hydration",
      "Deep nested DOM trees slow construction",
    ],
    fixes: [
      "Add defer or async to non-critical scripts",
      "Move scripts to the bottom of <body> or use next/script with strategy='lazyOnload'",
      "Use the preload scanner by putting <link rel='preload'> in <head>",
    ],
    devtools: "Performance → Main thread flamechart → 'Parse HTML' events",
    resources: [
      { label: "How browsers work — parsing (web.dev)", href: "https://web.dev/articles/howbrowserswork" },
      { label: "Render-blocking resources", href: "https://developer.chrome.com/docs/lighthouse/performance/render-blocking-resources/" },
    ],
  },
  {
    phase: "3. CSSOM Construction",
    color: "text-cyan-400 border-cyan-800 bg-cyan-950/20",
    badgeColor: "bg-cyan-950 border-cyan-700 text-cyan-300",
    metric: "Render blocked",
    what: "CSS files are fetched and parsed into the CSS Object Model in parallel with HTML. Rendering is blocked until all CSS is parsed — the browser can't display anything without a complete style map.",
    bottlenecks: [
      "Many CSS files or large unminified stylesheets",
      "CSS imports inside CSS files (serial fetching)",
      "@import chains that block parsing",
    ],
    fixes: [
      "Inline critical CSS for above-fold content",
      "Defer non-critical CSS with media='print' + onload swap",
      "Minify and combine CSS files",
    ],
    devtools: "Performance → Network row → look for CSS blocks before first paint",
    resources: [
      { label: "Render-blocking CSS (web.dev)", href: "https://web.dev/articles/defer-non-critical-css" },
      { label: "Critical CSS", href: "https://web.dev/articles/extract-critical-css" },
    ],
  },
  {
    phase: "4. Render Tree",
    color: "text-teal-400 border-teal-800 bg-teal-950/20",
    badgeColor: "bg-teal-950 border-teal-700 text-teal-300",
    metric: "(internal)",
    what: "The browser merges the DOM and CSSOM into a Render Tree. Nodes with display:none and elements in <head> are excluded. Each visible node gets its computed styles attached.",
    bottlenecks: [
      "Very deep DOM trees (> 1500 nodes) increase merge time",
      "Complex CSS selectors that require many ancestor lookups",
    ],
    fixes: [
      "Flatten DOM structure where possible",
      "Virtualize long lists (react-virtual, react-window)",
      "Use simple class-based selectors",
    ],
    devtools: "Performance → Summary tab → 'Recalculate Style' events",
    resources: [
      { label: "Render tree construction (web.dev)", href: "https://web.dev/articles/howbrowserswork#render-tree_construction" },
      { label: "Avoid large DOM sizes (Lighthouse)", href: "https://developer.chrome.com/docs/lighthouse/performance/dom-size/" },
    ],
  },
  {
    phase: "5. Layout",
    color: "text-yellow-400 border-yellow-800 bg-yellow-950/20",
    badgeColor: "bg-yellow-950 border-yellow-700 text-yellow-300",
    metric: "CLS trigger",
    what: "The browser calculates the position and size (x, y, width, height) of every render tree node. This is also called 'reflow'. Layout is expensive because changing one element can require recalculating its ancestors and siblings.",
    bottlenecks: [
      "Forced synchronous layout: reading layout properties (offsetWidth, clientHeight) after a DOM write triggers an immediate reflow",
      "Layout thrashing: alternating reads and writes in a loop",
      "Images without dimensions shift layout when they load (CLS)",
    ],
    fixes: [
      "Batch DOM reads then writes (avoid interleaving)",
      "Use requestAnimationFrame to batch visual updates",
      "Always set width/height on images and video elements",
      "Use CSS transform instead of top/left for animations",
    ],
    devtools: "Performance → Main thread → purple 'Layout' events. Long Layout = layout thrashing.",
    resources: [
      { label: "Avoid large layout shifts", href: "https://web.dev/articles/avoid-large-layout-shifts" },
      { label: "Forced reflow / layout thrashing", href: "https://web.dev/articles/avoid-large-layout-shifts" },
      { label: "FastDOM library (batches reads/writes)", href: "https://github.com/wilsonpage/fastdom" },
    ],
  },
  {
    phase: "6. Paint",
    color: "text-orange-400 border-orange-800 bg-orange-950/20",
    badgeColor: "bg-orange-950 border-orange-700 text-orange-300",
    metric: "FCP",
    what: "The browser rasterizes pixels: backgrounds, borders, text, shadows, images. 'First Contentful Paint' fires the moment the first text or image pixel is drawn on screen. Paint is expensive for complex visual effects.",
    bottlenecks: [
      "Heavy CSS effects: large box-shadows, filters, gradients that trigger full repaint",
      "Painting large areas that don't need to change",
      "JS blocking the main thread delays paint from starting",
    ],
    fixes: [
      "Use will-change: transform or translateZ(0) to promote stable elements to their own layer (use sparingly)",
      "Prefer CSS transform and opacity for animations — they skip layout and paint",
      "Use contain: paint to isolate subtrees",
    ],
    devtools: "Performance → Main thread → green 'Paint' events. 'First Contentful Paint' marker in the Experience row.",
    resources: [
      { label: "First Contentful Paint (FCP)", href: "https://web.dev/articles/fcp" },
      { label: "Rendering performance", href: "https://web.dev/articles/rendering-performance" },
      { label: "CSS will-change (MDN)", href: "https://developer.mozilla.org/en-US/docs/Web/CSS/will-change" },
    ],
  },
  {
    phase: "7. Composite",
    color: "text-green-400 border-green-800 bg-green-950/20",
    badgeColor: "bg-green-950 border-green-700 text-green-300",
    metric: "LCP",
    what: "The GPU combines painted layers into the final frame and displays it. Elements on separate compositor layers (transform/opacity animations, fixed elements, will-change) can be moved or faded without triggering layout or paint — just a compositing step.",
    bottlenecks: [
      "Too many promoted layers (memory cost — each layer uses GPU memory)",
      "Compositing complex 3D transforms",
    ],
    fixes: [
      "Use transform: translateX/Y/Z and opacity for animations — they composite-only",
      "Don't create layers unnecessarily — only promote elements that actually animate",
    ],
    devtools: "Performance → Layers panel. See the Frames section for GPU compositing time.",
    resources: [
      { label: "Stick to compositor-only properties", href: "https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count" },
      { label: "Largest Contentful Paint (LCP)", href: "https://web.dev/articles/lcp" },
      { label: "Chrome Layers panel", href: "https://developer.chrome.com/docs/devtools/layers/" },
    ],
  },
];

export default function PipelinePage() {
  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-4xl mx-auto px-4 py-12 flex flex-col gap-10">

        <header className="flex flex-col gap-3">
          <Link href="/" className="text-xs text-gray-500 hover:text-gray-300">← Back to home</Link>
          <h1 className="text-4xl font-bold tracking-tight">The Browser Rendering Pipeline</h1>
          <p className="text-lg text-gray-400 max-w-2xl">
            Seven stages from URL to pixels — what the browser does at each step,
            what can go wrong, and which Core Web Vital each stage affects.
          </p>
        </header>

        {/* Quick reference */}
        <section className="rounded-xl border border-gray-800 bg-gray-900/40 p-5">
          <p className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-4">Quick reference — vitals and pipeline stages</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { metric: "TTFB", stage: "Network", color: "text-purple-400", desc: "Measures server + network time before any bytes arrive" },
              { metric: "FCP", stage: "Paint", color: "text-orange-400", desc: "First pixel of text or image drawn on screen" },
              { metric: "LCP", stage: "Composite", color: "text-green-400", desc: "Largest above-fold element finishes rendering" },
              { metric: "CLS", stage: "Layout", color: "text-yellow-400", desc: "Accumulated unexpected position shifts" },
              { metric: "INP", stage: "All stages", color: "text-blue-400", desc: "Worst-case input delay; JS blocks main thread" },
            ].map((m) => (
              <div key={m.metric} className="rounded-lg bg-gray-800/60 px-3 py-2.5">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`font-mono font-bold text-sm ${m.color}`}>{m.metric}</span>
                  <span className="text-xs text-gray-500">← {m.stage}</span>
                </div>
                <p className="text-xs text-gray-400">{m.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Detailed stages */}
        {PIPELINE.map((stage, i) => (
          <section key={stage.phase} className={`rounded-xl border p-6 flex flex-col gap-5 ${stage.color}`}>
            <div className="flex items-center gap-3">
              <span className={`text-xs font-mono px-2 py-0.5 rounded border ${stage.badgeColor}`}>
                {stage.metric}
              </span>
              <h2 className="text-xl font-bold">{stage.phase}</h2>
            </div>

            <p className="text-sm text-gray-300 leading-relaxed">{stage.what}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Bottlenecks */}
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-red-400 mb-2">Common bottlenecks</p>
                <ul className="flex flex-col gap-1.5">
                  {stage.bottlenecks.map((b, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-gray-400">
                      <span className="text-red-500 mt-0.5 shrink-0 font-bold">✗</span>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Fixes */}
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-green-400 mb-2">How to fix</p>
                <ul className="flex flex-col gap-1.5">
                  {stage.fixes.map((f, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-gray-400">
                      <span className="text-green-500 mt-0.5 shrink-0 font-bold">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* DevTools tip */}
            <div className="rounded-lg bg-gray-900/60 px-4 py-3">
              <p className="text-xs font-mono text-gray-500 mb-1">Where to see this in DevTools:</p>
              <p className="text-sm text-gray-300">{stage.devtools}</p>
            </div>

            {/* Resources */}
            <div className="flex flex-wrap gap-2">
              {stage.resources.map((r) => (
                <a key={r.href} href={r.href} target="_blank" rel="noopener noreferrer"
                  className="text-xs px-3 py-1.5 rounded-lg border border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white transition-colors">
                  {r.label} ↗
                </a>
              ))}
            </div>

            {i < PIPELINE.length - 1 && (
              <div className="flex justify-center opacity-30">
                <span className="text-2xl">↓</span>
              </div>
            )}
          </section>
        ))}

        {/* Summary */}
        <section className="rounded-xl border border-gray-800 bg-gray-900/40 p-5 flex flex-col gap-3">
          <h2 className="text-sm font-mono text-gray-500 uppercase tracking-wider">The key insight</h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            Every Core Web Vital maps directly to a stage in this pipeline. To improve TTFB,
            optimize the Network stage. To improve FCP, remove render-blocking resources and
            move expensive JS off the critical path. To fix CLS, reserve space during Layout.
            To fix LCP, ensure the largest above-fold element is fetched early with a preload hint.
            To improve INP, ensure the main thread is never blocked for more than 50ms during
            user interactions.
          </p>
          <div className="flex flex-wrap gap-2 mt-1">
            <Link href="/metrics" className="text-xs px-3 py-1.5 rounded-lg bg-blue-950 border border-blue-900 text-blue-400 hover:bg-blue-900 transition-colors">
              Live metrics measurement →
            </Link>
            <Link href="/" className="text-xs px-3 py-1.5 rounded-lg border border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white transition-colors">
              ← Scenarios
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
