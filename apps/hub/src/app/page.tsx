import Link from "next/link";

const scenarios = [
  {
    slug: "rerenders",
    title: "Unnecessary Re-renders",
    description:
      "Components re-rendering when nothing they depend on changed. Diagnose with React DevTools Profiler.",
    penalty: "CPU — wasted render cycles on every parent state change",
  },
  {
    slug: "expensive-compute",
    title: "Expensive Computations",
    description:
      "Heavy synchronous work running inside render (fibonacci, sorting, filtering large arrays).",
    penalty: "CPU — blocks the main thread and delays paint",
  },
  {
    slug: "large-lists",
    title: "Large List Rendering",
    description:
      "Rendering thousands of DOM nodes at once vs. virtualizing only what's in the viewport.",
    penalty: "CPU + Memory — DOM size blows up, scroll stutters",
  },
  {
    slug: "context-thrash",
    title: "Context Thrashing",
    description:
      "A single large Context object causing every consumer to re-render on any value change.",
    penalty: "CPU — full subtree re-renders on unrelated state updates",
  },
  {
    slug: "bundle-splitting",
    title: "Bundle Splitting",
    description:
      "Loading everything upfront vs. dynamically importing heavy components only when needed.",
    penalty: "Network + TTI — large initial bundle delays interactivity",
  },
  {
    slug: "data-fetching",
    title: "Data Fetching Waterfalls",
    description:
      "Sequential fetches where requests wait for each other vs. parallel fetch with Promise.all.",
    penalty: "Network — total load time = sum of all requests instead of max",
  },
] as const;

export default function Home() {
  return (
    <main className="flex flex-col gap-12 px-6 py-16 max-w-4xl mx-auto w-full">
      <header>
        <h1 className="text-4xl font-bold tracking-tight text-white">
          React Performance Sandbox
        </h1>
        <p className="mt-3 text-lg text-gray-400">
          Each scenario ships a{" "}
          <span className="text-red-400 font-semibold">bad</span> and a{" "}
          <span className="text-green-400 font-semibold">good</span> version.
          Open React DevTools Profiler, record, interact, and compare flame
          graphs.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        {scenarios.map((s) => (
          <div
            key={s.slug}
            className="rounded-xl border border-gray-800 bg-gray-900 p-5 flex flex-col gap-3"
          >
            <h2 className="text-lg font-semibold text-white">{s.title}</h2>
            <p className="text-sm text-gray-400 flex-1">{s.description}</p>
            <p className="text-xs text-yellow-500 font-mono">{s.penalty}</p>
            <div className="flex gap-3 mt-1">
              <Link
                href={`/scenarios/${s.slug}/bad`}
                className="flex-1 text-center rounded-lg bg-red-950 hover:bg-red-900 border border-red-800 text-red-300 text-sm font-medium py-2 transition-colors"
              >
                Bad
              </Link>
              <Link
                href={`/scenarios/${s.slug}/good`}
                className="flex-1 text-center rounded-lg bg-green-950 hover:bg-green-900 border border-green-800 text-green-300 text-sm font-medium py-2 transition-colors"
              >
                Good
              </Link>
            </div>
          </div>
        ))}
      </section>

      <footer className="text-xs text-gray-600">
        Tip: open Chrome DevTools → Performance tab (or React DevTools → Profiler)
        before interacting with any scenario page.
      </footer>
    </main>
  );
}
