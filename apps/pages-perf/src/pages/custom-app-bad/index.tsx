/**
 * BAD: _app.tsx Anti-pattern — see src/pages/_app.bad.tsx.md for the pattern
 *
 * This page demonstrates what happens when _app.tsx does too much:
 * heavy initialization, global data fetching, or synchronous work that runs
 * on EVERY page load — even pages that don't need it.
 *
 * The actual bad _app is documented in _app.tsx (see comments there).
 * This page is a controlled demo of the resulting symptoms.
 *
 * Problems with overloaded _app.tsx:
 *   1. Any async operation in getInitialProps on _app blocks ALL pages.
 *   2. Heavy synchronous initialization (analytics, A/B, feature flags) adds
 *      to hydration time on every page.
 *   3. Large global state initialized here inflates the JS bundle for every
 *      route, even ones that don't use that state.
 *
 * How to observe:
 *   1. Check _app.tsx — it has a 500ms simulated global fetch.
 *   2. Navigate between pages — every navigation incurs this delay because
 *      getInitialProps on App runs on every client-side transition too.
 *   3. DevTools → Performance → record a page navigation to see the delay.
 */

import Link from "next/link";

export default function CustomAppBad() {
  return (
    <main className="max-w-2xl mx-auto px-6 py-12 flex flex-col gap-8 min-h-screen bg-gray-950 text-white">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2 py-1 rounded bg-red-950 text-red-400 border border-red-800">
            BAD
          </span>
          <h1 className="text-2xl font-bold">_app.tsx Global Fetch Anti-pattern</h1>
        </div>
        <p className="text-sm text-gray-400">
          The current <code className="text-red-400">_app.tsx</code> has a slow
          global <code>getInitialProps</code> that blocks every page load and
          client-side navigation. Check <code>src/pages/_app.tsx</code> and
          compare with the good version.
        </p>
      </header>

      <div className="rounded-xl border border-gray-700 bg-gray-800 p-6 flex flex-col gap-3">
        <p className="text-sm text-gray-300 font-semibold">Impact summary</p>
        <ul className="text-sm text-gray-400 list-disc list-inside space-y-1">
          <li>Every page load blocked by the global fetch (~500ms)</li>
          <li>Every client-side navigation also triggers the global fetch</li>
          <li>Pages that don&apos;t need global data pay the cost anyway</li>
          <li>getInitialProps disables Next.js automatic static optimization</li>
        </ul>
      </div>

      <div className="rounded-xl border border-yellow-900 bg-yellow-950 p-4 text-sm text-yellow-200">
        <strong>Key fact:</strong> Adding <code>getInitialProps</code> to{" "}
        <code>_app.tsx</code> opts the entire application out of Automatic
        Static Optimization. Every page becomes server-rendered even if it
        has no server-side data requirements.
      </div>

      <Link href="/custom-app-good" className="text-sm text-green-400 hover:underline">
        → See the per-page data loading pattern
      </Link>
    </main>
  );
}
