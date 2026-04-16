import Link from "next/link";

const tools = [
  {
    href: "/tools/react-profiler",
    icon: "⚛",
    title: "React DevTools Profiler",
    description:
      "Records which components rendered, why they rendered, and how long each render took. The primary tool for diagnosing unnecessary re-renders and slow component trees.",
    usedFor: ["Unnecessary re-renders", "Expensive components", "Context thrashing"],
    install: "Browser extension",
  },
  {
    href: "/tools/chrome-performance",
    icon: "⏱",
    title: "Chrome Performance / CPU Profiler",
    description:
      "Full main-thread timeline: scripting, layout, painting, and frame rate. Covers CPU profiles, memory heap snapshots, network waterfalls, and JS coverage.",
    usedFor: ["Long tasks", "Frame drops", "Bundle size", "Memory leaks"],
    install: "Built into Chrome DevTools",
  },
  {
    href: "/tools/node-profiler",
    icon: "🔍",
    title: "Node.js Inspector & Flamegraphs",
    description:
      "Profile server-side code — getServerSideProps, route handlers, middleware — using the same Chrome DevTools UI connected to the Node.js process. Also covers clinic.js and 0x.",
    usedFor: ["SSR bottlenecks", "Build-time profiling", "Server CPU hotspots"],
    install: "Built into Node.js (--inspect flag)",
  },
];

export default function ToolsIndex() {
  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-3xl mx-auto px-6 py-16 flex flex-col gap-10">
        <header>
          <Link href="/" className="text-xs text-gray-500 hover:text-gray-300">
            ← Hub
          </Link>
          <h1 className="text-3xl font-bold mt-4">Profiling Tools</h1>
          <p className="text-gray-400 mt-2">
            Step-by-step guides for every tool used in the performance scenarios.
          </p>
        </header>

        <div className="flex flex-col gap-4">
          {tools.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="rounded-xl border border-gray-800 bg-gray-900 p-5 flex flex-col gap-3 hover:border-gray-600 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{t.icon}</span>
                <div>
                  <p className="font-semibold text-white">{t.title}</p>
                  <p className="text-xs text-gray-500">{t.install}</p>
                </div>
              </div>
              <p className="text-sm text-gray-400">{t.description}</p>
              <div className="flex flex-wrap gap-2">
                {t.usedFor.map((u) => (
                  <span
                    key={u}
                    className="text-xs px-2 py-0.5 rounded bg-gray-800 text-gray-400"
                  >
                    {u}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
