import Link from "next/link";

const scenarios = [
  {
    slug: "getServerSideProps",
    title: "getServerSideProps Waterfall",
    description:
      "Sequential data fetching in getServerSideProps vs. parallel fetches. Blocks TTFB on every request.",
    penalty: "TTFB — user waits for all data before receiving any HTML",
  },
  {
    slug: "getStaticProps",
    title: "getStaticProps — Missing ISR",
    description:
      "Re-fetching on every build vs. Incremental Static Regeneration (ISR) with revalidate.",
    penalty: "Build time + stale data — full rebuild for minor content changes",
  },
  {
    slug: "blocking-render",
    title: "Blocking Client-Side Render",
    description:
      "useEffect data fetch that leaves the page blank vs. getServerSideProps + skeleton streaming.",
    penalty: "CLS + LCP — layout shift and blank flash before data arrives",
  },
  {
    slug: "custom-app",
    title: "_app.tsx Perf Anti-patterns",
    description:
      "Global data fetching in _app causing every page to wait, vs. per-page data loading.",
    penalty: "TTFB — shared blocking fetch cascades across all routes",
  },
] as const;

export default function Home() {
  return (
    <main className="flex flex-col gap-12 px-6 py-16 max-w-4xl mx-auto w-full min-h-screen bg-gray-950 text-white">
      <header>
        <div className="text-xs font-mono text-purple-400 mb-2">Pages Router — Next.js 15</div>
        <h1 className="text-4xl font-bold tracking-tight">Pages Router Performance Issues</h1>
        <p className="mt-3 text-lg text-gray-400">
          Performance anti-patterns specific to the Pages Router:{" "}
          <code className="text-purple-300">getServerSideProps</code>,{" "}
          <code className="text-purple-300">getStaticProps</code>, ISR, and{" "}
          <code className="text-purple-300">_app.tsx</code> pitfalls.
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
                href={`/${s.slug}-bad`}
                className="flex-1 text-center rounded-lg bg-red-950 hover:bg-red-900 border border-red-800 text-red-300 text-sm font-medium py-2 transition-colors"
              >
                Bad
              </Link>
              <Link
                href={`/${s.slug}-good`}
                className="flex-1 text-center rounded-lg bg-green-950 hover:bg-green-900 border border-green-800 text-green-300 text-sm font-medium py-2 transition-colors"
              >
                Good
              </Link>
            </div>
          </div>
        ))}
      </section>

      <footer className="text-xs text-gray-600 flex flex-wrap gap-x-4 gap-y-1">
        <span>Running on port 3001.</span>
        <a href="http://localhost:3000" className="hover:text-gray-400 transition-colors">App Router hub → port 3000</a>
        <a href="http://localhost:3002" className="hover:text-gray-400 transition-colors">Browser Rendering → port 3002</a>
      </footer>
    </main>
  );
}
