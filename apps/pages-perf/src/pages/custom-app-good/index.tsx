/**
 * GOOD: Per-Page Data Loading
 *
 * Fix: Remove getInitialProps from _app.tsx. Each page fetches only what it
 * needs via its own getServerSideProps or getStaticProps.
 *
 * Benefits:
 *   1. Pages that don't need server data are statically optimized (CDN-served).
 *   2. No global blocking fetch on every navigation.
 *   3. Each page's data requirements are co-located and obvious.
 *   4. Automatic Static Optimization is restored for pages without getSSP/GSP.
 *
 * For truly global data (e.g., user session, feature flags):
 *   - Use a lightweight client-side context initialized in _app.tsx WITHOUT
 *     getInitialProps — fetch lazily after hydration.
 *   - Or use Next.js middleware for auth/session (runs at the edge, no JS cost).
 *   - Or use SWR's global cache with a preload in _app without blocking.
 */

import Link from "next/link";

export default function CustomAppGood() {
  return (
    <main className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-8 min-h-screen bg-gray-950 text-white">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2 py-1 rounded bg-green-950 text-green-400 border border-green-800">
            GOOD
          </span>
          <h1 className="text-2xl font-bold">Per-Page Data Loading</h1>
        </div>
        <p className="text-sm text-gray-400">
          <code className="text-green-400">_app.tsx</code> has no{" "}
          <code>getInitialProps</code>. Each page owns its data. Pages without
          data needs are statically optimized.
        </p>
      </header>

      <div className="rounded-xl border border-gray-700 bg-gray-800 p-6 flex flex-col gap-3">
        <p className="text-sm text-gray-300 font-semibold">Best practices checklist</p>
        <ul className="text-sm text-gray-400 list-disc list-inside space-y-1">
          <li>
            <code className="text-green-400">_app.tsx</code> — providers, fonts, global styles only
          </li>
          <li>Data for a page lives in that page&apos;s getStaticProps or getServerSideProps</li>
          <li>Prefer getStaticProps + ISR over getServerSideProps when data allows</li>
          <li>Use middleware for auth guards — keeps page components clean</li>
          <li>Lazy-initialize analytics and tracking after hydration (useEffect)</li>
        </ul>
      </div>

      <Link href="/custom-app-bad" className="text-sm text-red-400 hover:underline">
        ← See the global _app anti-pattern
      </Link>
    </main>
  );
}
