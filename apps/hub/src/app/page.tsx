import Link from "next/link";

const scenarios = [
  {
    slug: "rerenders",
    title: "Unnecessary Re-renders",
    description: "Components re-rendering when nothing they depend on changed.",
    penalty: "CPU",
    tools: ["⚛ React Profiler", "⏱ CPU Profile"],
  },
  {
    slug: "expensive-compute",
    title: "Expensive Computations",
    description: "Heavy synchronous work (fibonacci) inside render, run on every state change.",
    penalty: "CPU / Main thread",
    tools: ["⏱ CPU Profile", "⚛ React Profiler"],
  },
  {
    slug: "large-lists",
    title: "Large List Rendering",
    description: "10,000 DOM nodes vs. virtualizing only what's in the viewport.",
    penalty: "CPU + Memory",
    tools: ["🧠 Memory", "⏱ CPU Profile"],
  },
  {
    slug: "context-thrash",
    title: "Context Thrashing",
    description: "One big Context re-renders every consumer on any value change.",
    penalty: "CPU",
    tools: ["⚛ React Profiler"],
  },
  {
    slug: "bundle-splitting",
    title: "Bundle Splitting",
    description: "Static import includes chart code in the initial bundle vs. dynamic import.",
    penalty: "Network / TTI",
    tools: ["📊 Coverage", "🌐 Network"],
  },
  {
    slug: "data-fetching",
    title: "Data Fetching Waterfalls",
    description: "Sequential awaits vs. Promise.all in React Server Components.",
    penalty: "TTFB",
    tools: ["🌐 Network", "🔍 Node Inspector"],
  },
] as const;

const toolLinks = [
  { href: "/tools/react-profiler", icon: "⚛", label: "React Profiler", sub: "Extension" },
  { href: "/tools/chrome-performance", icon: "⏱", label: "Chrome DevTools", sub: "Built-in" },
  { href: "/tools/node-profiler", icon: "🔍", label: "Node Inspector", sub: "Built-in" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-950 text-white flex flex-col gap-14 px-6 py-16 max-w-4xl mx-auto w-full">

      <header className="flex flex-col gap-3">
        <h1 className="text-4xl font-bold tracking-tight">React Performance Sandbox</h1>
        <p className="text-lg text-gray-400 max-w-2xl">
          Each scenario has a{" "}
          <span className="text-red-400 font-semibold">Bad</span> page (with the
          anti-pattern) and a{" "}
          <span className="text-green-400 font-semibold">Good</span> page (with
          the fix). Every page explains the <em>why</em>, shows live metrics, and
          walks you through the right profiling tool.
        </p>
      </header>

      {/* Scenarios */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xs font-mono text-gray-500 uppercase tracking-wider">
          Scenarios — App Router (port 3000)
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {scenarios.map((s) => (
            <div
              key={s.slug}
              className="rounded-xl border border-gray-800 bg-gray-900 p-4 flex flex-col gap-3"
            >
              <div>
                <h3 className="font-semibold text-white">{s.title}</h3>
                <p className="text-sm text-gray-400 mt-1">{s.description}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <span className="text-xs px-2 py-0.5 rounded bg-yellow-950 text-yellow-500 border border-yellow-900/50">
                  {s.penalty}
                </span>
                {s.tools.map((t) => (
                  <span key={t} className="text-xs px-2 py-0.5 rounded bg-gray-800 text-gray-500">
                    {t}
                  </span>
                ))}
              </div>
              <div className="flex gap-2 mt-auto">
                <Link
                  href={`/scenarios/${s.slug}/bad`}
                  className="flex-1 text-center rounded-lg bg-red-950 hover:bg-red-900 border border-red-900 text-red-300 text-xs font-medium py-2 transition-colors"
                >
                  Bad →
                </Link>
                <Link
                  href={`/scenarios/${s.slug}/good`}
                  className="flex-1 text-center rounded-lg bg-green-950 hover:bg-green-900 border border-green-900 text-green-300 text-xs font-medium py-2 transition-colors"
                >
                  Good →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pages Router link */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xs font-mono text-gray-500 uppercase tracking-wider">
          Pages Router Scenarios (port 3001)
        </h2>
        <a
          href="http://localhost:3001"
          className="rounded-xl border border-purple-900/50 bg-purple-950/20 p-4 hover:border-purple-700/60 transition-colors flex items-center justify-between"
        >
          <div>
            <p className="font-semibold text-white">pages-perf app</p>
            <p className="text-sm text-gray-400 mt-0.5">
              getServerSideProps waterfall · ISR · useEffect fetch anti-pattern · _app.tsx pitfalls
            </p>
          </div>
          <span className="text-purple-400 text-sm shrink-0">→</span>
        </a>
      </section>

      {/* Browser rendering */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xs font-mono text-gray-500 uppercase tracking-wider">
          Browser Rendering (port 3002)
        </h2>
        <a
          href="http://localhost:3002"
          className="rounded-xl border border-blue-900/50 bg-blue-950/20 p-4 hover:border-blue-700/60 transition-colors flex items-center justify-between"
        >
          <div>
            <p className="font-semibold text-white">browser-rendering app</p>
            <p className="text-sm text-gray-400 mt-0.5">
              Rendering pipeline · Core Web Vitals · LCP preload · CLS skeletons · Heavy CPU / Web Workers
            </p>
          </div>
          <span className="text-blue-400 text-sm shrink-0">→</span>
        </a>
      </section>

      {/* Profiling tools */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xs font-mono text-gray-500 uppercase tracking-wider">
          Profiling Tools
        </h2>
        <div className="flex flex-wrap gap-3">
          {toolLinks.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="flex items-center gap-3 rounded-xl border border-gray-800 bg-gray-900 px-4 py-3 hover:border-gray-600 transition-colors"
            >
              <span className="text-xl">{t.icon}</span>
              <div>
                <p className="text-sm font-medium text-white">{t.label}</p>
                <p className="text-xs text-gray-500">{t.sub}</p>
              </div>
            </Link>
          ))}
          <Link
            href="/tools"
            className="flex items-center gap-3 rounded-xl border border-dashed border-gray-700 px-4 py-3 hover:border-gray-500 transition-colors text-gray-500 hover:text-gray-300"
          >
            <span className="text-xl">📖</span>
            <p className="text-sm">All tool guides</p>
          </Link>
        </div>
      </section>

      <footer className="text-xs text-gray-600 border-t border-gray-900 pt-6">
        Open DevTools before visiting any scenario. Each scenario page tells you exactly what
        to click and what to look for.
      </footer>
    </main>
  );
}
