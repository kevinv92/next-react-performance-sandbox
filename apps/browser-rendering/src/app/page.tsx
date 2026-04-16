import Link from "next/link";

const scenarios = [
  {
    slug: "ttfb",
    title: "Time to First Byte (TTFB)",
    description: "Async Server Component that blocks HTML response vs. streaming with Suspense so the shell arrives instantly.",
    metric: "TTFB",
    color: "purple",
  },
  {
    slug: "lcp",
    title: "Largest Contentful Paint (LCP)",
    description: "Hero image without vs. with priority preload. Directly controls when the biggest above-fold element appears.",
    metric: "LCP",
    color: "blue",
  },
  {
    slug: "cls",
    title: "Cumulative Layout Shift (CLS)",
    description: "Content that jumps the layout when it loads vs. reserved-space skeletons that prevent shifts.",
    metric: "CLS",
    color: "orange",
  },
  {
    slug: "inp",
    title: "Interaction to Next Paint (INP)",
    description: "Synchronous filter over 5 000 items blocks every keystroke vs. useDeferredValue so input stays instant.",
    metric: "INP",
    color: "yellow",
  },
  {
    slug: "heavy-cpu",
    title: "Heavy CPU / Render Blocking",
    description: "Synchronous JS at module load time blocks the browser from painting anything. Shows direct FCP and INP impact.",
    metric: "FCP + INP",
    color: "red",
  },
] as const;

const COLOR_BADGE: Record<string, string> = {
  purple: "bg-purple-950 text-purple-400 border-purple-900",
  blue: "bg-blue-950 text-blue-400 border-blue-900",
  orange: "bg-orange-950 text-orange-400 border-orange-900",
  yellow: "bg-yellow-950 text-yellow-400 border-yellow-900",
  red: "bg-red-950 text-red-400 border-red-900",
};

// Mini pipeline visualization — server rendered, no JS needed
const PIPELINE_STEPS = [
  { phase: "Network", detail: "DNS → TCP → TLS → HTTP", metric: "← TTFB measured here", color: "text-purple-400 border-purple-800" },
  { phase: "HTML Parse", detail: "bytes → tokens → DOM nodes (streaming)", metric: "⚠ <script> pauses parser", color: "text-blue-400 border-blue-800" },
  { phase: "CSSOM", detail: "CSS fetched + parsed in parallel", metric: "⚠ blocks rendering (not parsing)", color: "text-cyan-400 border-cyan-800" },
  { phase: "Render Tree", detail: "DOM + CSSOM merged, display:none pruned", metric: "", color: "text-teal-400 border-teal-800" },
  { phase: "Layout", detail: "x/y/width/height calculated for every node", metric: "⚠ JS can force reflow mid-execution", color: "text-yellow-400 border-yellow-800" },
  { phase: "Paint", detail: "pixels written: bg, text, images, borders", metric: "← FCP fires on first pixel", color: "text-orange-400 border-orange-800" },
  { phase: "Composite", detail: "GPU combines layers → frame on screen", metric: "← LCP fires when largest element paints", color: "text-green-400 border-green-800" },
];

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col gap-14 px-6 py-16 max-w-4xl mx-auto w-full">

      <header className="flex flex-col gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <p className="text-xs font-mono text-purple-400">apps/browser-rendering · port 3002</p>
          <span className="text-gray-700">·</span>
          <a href="http://localhost:3000" className="text-xs font-mono text-gray-500 hover:text-gray-300 transition-colors">
            App Router hub → port 3000
          </a>
          <a href="http://localhost:3001" className="text-xs font-mono text-gray-500 hover:text-gray-300 transition-colors">
            Pages Router → port 3001
          </a>
        </div>
        <h1 className="text-4xl font-bold tracking-tight">Browser Rendering</h1>
        <p className="text-lg text-gray-400 max-w-2xl">
          How the browser turns bytes into pixels — and how every step maps to a
          Core Web Vital you can measure.
        </p>
      </header>

      {/* Pipeline overview */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-mono text-gray-500 uppercase tracking-wider">
            The Rendering Pipeline
          </h2>
          <Link href="/pipeline" className="text-xs text-blue-400 hover:underline">
            Full explainer →
          </Link>
        </div>

        <div className="flex flex-col gap-1.5">
          {PIPELINE_STEPS.map((step, i) => (
            <div key={step.phase} className="flex items-stretch gap-3">
              {/* connector line */}
              <div className="flex flex-col items-center w-6 shrink-0">
                <div className={`w-2.5 h-2.5 rounded-full border-2 mt-1.5 ${step.color}`} />
                {i < PIPELINE_STEPS.length - 1 && (
                  <div className="w-px flex-1 bg-gray-800 mt-1" />
                )}
              </div>
              <div className={`rounded-lg border px-3 py-2 flex-1 mb-1 ${step.color.replace("text-", "border-").replace("400", "900/50")} bg-gray-900/40`}>
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className={`text-sm font-semibold ${step.color}`}>{step.phase}</span>
                  <span className="text-xs text-gray-500">{step.detail}</span>
                  {step.metric && (
                    <span className="text-xs text-yellow-500 font-mono ml-auto">{step.metric}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Live metrics */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-mono text-gray-500 uppercase tracking-wider">
            Core Web Vitals
          </h2>
          <Link href="/metrics" className="text-xs text-blue-400 hover:underline">
            Live measurement →
          </Link>
        </div>

        <Link href="/metrics" className="rounded-xl border border-blue-900/40 bg-blue-950/10 p-4 hover:border-blue-700/50 transition-colors">
          <div className="grid grid-cols-5 gap-2 text-center">
            {[
              { name: "TTFB", desc: "Server time + network" },
              { name: "FCP", desc: "First pixel on screen" },
              { name: "LCP", desc: "Largest element visible" },
              { name: "CLS", desc: "Layout shift score" },
              { name: "INP", desc: "Input responsiveness" },
            ].map((m) => (
              <div key={m.name} className="flex flex-col gap-1">
                <p className="text-sm font-mono font-bold text-blue-300">{m.name}</p>
                <p className="text-xs text-gray-500">{m.desc}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-600 text-center mt-3">
            Click to open the live measurement page →
          </p>
        </Link>
      </section>

      {/* Scenarios */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xs font-mono text-gray-500 uppercase tracking-wider">Scenarios</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {scenarios.map((s) => (
            <div key={s.slug} className="rounded-xl border border-gray-800 bg-gray-900 p-4 flex flex-col gap-3">
              <div>
                <span className={`text-xs px-2 py-0.5 rounded border font-mono ${COLOR_BADGE[s.color]}`}>
                  {s.metric}
                </span>
                <h3 className="font-semibold text-white mt-2">{s.title}</h3>
                <p className="text-sm text-gray-400 mt-1">{s.description}</p>
              </div>
              <div className="flex gap-2 mt-auto">
                <Link href={`/scenarios/${s.slug}/bad`}
                  className="flex-1 text-center rounded-lg bg-red-950 hover:bg-red-900 border border-red-900 text-red-300 text-xs font-medium py-2 transition-colors">
                  Bad →
                </Link>
                <Link href={`/scenarios/${s.slug}/good`}
                  className="flex-1 text-center rounded-lg bg-green-950 hover:bg-green-900 border border-green-900 text-green-300 text-xs font-medium py-2 transition-colors">
                  Good →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Resources */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xs font-mono text-gray-500 uppercase tracking-wider">Resources</h2>
        <div className="flex flex-wrap gap-2">
          {[
            { label: "How browsers work (MDN)", href: "https://developer.mozilla.org/en-US/docs/Web/Performance/How_browsers_work" },
            { label: "Core Web Vitals (web.dev)", href: "https://web.dev/articles/vitals" },
            { label: "Rendering Performance (web.dev)", href: "https://web.dev/articles/rendering-performance" },
            { label: "Chrome DevTools Performance", href: "https://developer.chrome.com/docs/devtools/performance/" },
            { label: "Optimize LCP", href: "https://web.dev/articles/optimize-lcp" },
            { label: "Avoid large layout shifts", href: "https://web.dev/articles/cls" },
            { label: "Optimize INP", href: "https://web.dev/articles/optimize-inp" },
            { label: "web-vitals npm package", href: "https://github.com/GoogleChrome/web-vitals" },
          ].map((r) => (
            <a key={r.href} href={r.href} target="_blank" rel="noopener noreferrer"
              className="text-xs px-3 py-1.5 rounded-lg border border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white transition-colors">
              {r.label} ↗
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
