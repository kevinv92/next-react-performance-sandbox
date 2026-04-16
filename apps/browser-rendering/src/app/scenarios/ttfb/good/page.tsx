import { Suspense } from "react";
import { ScenarioShell } from "@/components/ScenarioShell";

// Same slow data source as the bad version — 2s delay unchanged.
// The fix isn't making the data faster; it's not blocking the HTML response.
async function fetchDashboardData() {
  const start = Date.now();
  await new Promise((r) => setTimeout(r, 2000));
  return {
    users: 12_847,
    revenue: 94_230,
    orders: 3_891,
    serverMs: Date.now() - start,
  };
}

// ── Async component that lives BEHIND a Suspense boundary ────────────────────
// This runs on the server but does NOT block the page shell.
// Next.js streams its HTML output once the promise resolves.
async function DashboardData() {
  const data = await fetchDashboardData();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
      <div className="rounded-xl border border-green-900/50 bg-green-950/20 p-4">
        <p className="text-3xl font-mono font-bold text-green-400">{data.users.toLocaleString()}</p>
        <p className="text-xs text-gray-500 mt-1">users</p>
      </div>
      <div className="rounded-xl border border-green-900/50 bg-green-950/20 p-4">
        <p className="text-3xl font-mono font-bold text-green-300">${data.revenue.toLocaleString()}</p>
        <p className="text-xs text-gray-500 mt-1">revenue</p>
      </div>
      <div className="rounded-xl border border-green-900/50 bg-green-950/20 p-4">
        <p className="text-3xl font-mono font-bold text-green-200">{data.orders.toLocaleString()}</p>
        <p className="text-xs text-gray-500 mt-1">orders</p>
      </div>
      <div className="rounded-xl border border-green-900/50 bg-green-950/20 p-4">
        <p className="text-3xl font-mono font-bold text-green-100">{data.serverMs}ms</p>
        <p className="text-xs text-gray-500 mt-1">server fetch time</p>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="rounded-xl border border-gray-800 bg-gray-900/40 p-4">
          <div className="h-8 w-24 mx-auto bg-gray-700 rounded animate-pulse mb-2" />
          <div className="h-3 w-16 mx-auto bg-gray-800 rounded animate-pulse" />
        </div>
      ))}
    </div>
  );
}

// ── Page (synchronous Server Component) ─────────────────────────────────────
// No awaits here — this component returns immediately.
// Next.js sends the HTML shell (ScenarioShell + skeleton) right away.
// DashboardData streams in over the open HTTP connection after 2s.
export default function TtfbGoodPage() {
  return (
    <ScenarioShell
      title="TTFB — Streaming with Suspense"
      variant="good"
      slug="ttfb"
      why={{
        headline: "The page shell renders and streams immediately. Slow data arrives later over the same HTTP connection — TTFB is fast, the user sees content instantly.",
        points: [
          { text: "The page component is synchronous (no await) — Next.js sends HTML within milliseconds of the request." },
          { text: "DashboardData is an async Server Component wrapped in Suspense — it runs in parallel but doesn't block the shell." },
          { text: "React streams the resolved DashboardData HTML into the open connection once it resolves." },
          { text: "The skeleton shows immediately and is replaced by real data 2s later — no blank screen." },
          { text: "TTFB drops from ~2 000ms to < 50ms. FCP fires when the shell paints, not when data arrives." },
        ],
      }}
      tool={{
        name: "Chrome Network Tab",
        steps: [
          "Open DevTools → Network tab. Enable 'Disable cache'.",
          "Hard-reload (Cmd+Shift+R). Click the HTML document request → Timing tab.",
          "TTFB should now be < 50ms — the server sends the shell immediately.",
          "Watch the document request's Total Time: it stays open for ~2s as React streams the data chunk.",
          "Click the HTML document → Preview or Response. You'll see the shell HTML arrive first, then a <script> chunk with the DashboardData HTML.",
          "Compare screenshots: you see the skeleton immediately vs the blank screen in the bad version.",
        ],
        lookFor: {
          bad: "TTFB ~2 000ms. HTML arrives in one chunk after the full wait.",
          good: "TTFB < 50ms. HTML arrives in two chunks: shell immediately, data chunk ~2s later. FCP is near TTFB.",
        },
      }}
      resources={[
        { label: "Next.js streaming + Suspense", href: "https://nextjs.org/docs/app/building-your-application/routing/loading-ui-and-streaming" },
        { label: "Optimize TTFB", href: "https://web.dev/articles/optimize-ttfb" },
        { label: "React Suspense for data fetching", href: "https://react.dev/reference/react/Suspense" },
        { label: "Edge runtime for lower TTFB", href: "https://nextjs.org/docs/app/building-your-application/rendering/edge-and-nodejs-runtimes" },
        { label: "HTTP streaming explainer", href: "https://developer.chrome.com/docs/lighthouse/performance/uses-optimized-images/" },
      ]}
    >
      <div className="flex flex-col gap-5">

        {/* TTFB indicator */}
        <div className="rounded-xl border border-green-900/60 bg-green-950/20 p-5">
          <p className="text-xs font-mono text-green-400 uppercase tracking-wider mb-3">
            Page shell — streamed immediately (fast TTFB)
          </p>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="text-3xl font-mono font-bold text-green-400">&lt; 50ms</p>
              <p className="text-xs text-gray-500 mt-1">TTFB (check Network tab)</p>
            </div>
            <div>
              <p className="text-3xl font-mono font-bold text-green-300">streaming</p>
              <p className="text-xs text-gray-500 mt-1">data delivery method</p>
            </div>
          </div>
        </div>

        {/* Dashboard data — streams in after 2s, shows skeleton while waiting */}
        <div className="rounded-xl border border-gray-800 bg-gray-900/30 p-5">
          <p className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-4">
            Dashboard data (streams in after ~2s — same fetch as bad version)
          </p>
          <Suspense fallback={<DashboardSkeleton />}>
            <DashboardData />
          </Suspense>
        </div>

        {/* How it works */}
        <div className="rounded-lg bg-gray-900/60 border border-gray-800 px-4 py-3">
          <p className="text-xs font-mono text-gray-500 mb-2">Why TTFB is fast — no blocking await at page level:</p>
          <pre className="text-xs text-green-300 overflow-x-auto">{`// Page is synchronous — returns immediately
// Next.js sends HTML shell within milliseconds
export default function Page() {
  return (
    <Shell>
      {/* Suspense sends skeleton immediately */}
      {/* DashboardData streams in when it resolves */}
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardData /> {/* async — awaits 2s on the server */}
      </Suspense>
    </Shell>
  );
}

// This async component streams its HTML output
async function DashboardData() {
  await fetchData(); // 2s — but doesn't block the shell
  return <DataDisplay />;
}`}</pre>
        </div>

        {/* Streaming timeline */}
        <div className="rounded-xl border border-gray-800 bg-gray-900/30 p-4">
          <p className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-3">
            Network waterfall — with streaming
          </p>
          <div className="flex flex-col gap-2">
            {[
              { time: "0ms", label: "Browser sends HTTP request", color: "bg-purple-500" },
              { time: "~20ms", label: "Server sends first HTML chunk (shell + skeleton)", color: "bg-green-500" },
              { time: "~30ms", label: "Browser receives HTML shell — FCP fires", color: "bg-blue-500" },
              { time: "~40ms", label: "CSS and JS fetches begin in parallel", color: "bg-cyan-500" },
              { time: "~2 020ms", label: "Server resolves data → streams second HTML chunk", color: "bg-yellow-500" },
              { time: "~2 030ms", label: "React hydrates the streamed data, skeleton replaced", color: "bg-green-700" },
            ].map((row) => (
              <div key={row.time} className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full shrink-0 ${row.color}`} />
                <span className="text-xs font-mono text-gray-500 w-24 shrink-0">{row.time}</span>
                <span className="text-xs text-gray-400">{row.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ScenarioShell>
  );
}
