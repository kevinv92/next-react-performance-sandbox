import { ScenarioShell } from "@/components/ScenarioShell";

// ── Artificial slow fetch ────────────────────────────────────────────────────
// Simulates a slow database query or slow external API call (2s delay).
// In a real app this could be: an ORM query with N+1 issues, a third-party
// API with high latency, a cold serverless function, or missing DB indexes.
async function fetchDashboardData(): Promise<{
  users: number;
  revenue: number;
  orders: number;
  serverMs: number;
}> {
  const start = Date.now();
  await new Promise((r) => setTimeout(r, 2000)); // ← 2s artificial delay
  return {
    users: 12_847,
    revenue: 94_230,
    orders: 3_891,
    serverMs: Date.now() - start,
  };
}

// ── Page (async Server Component) ───────────────────────────────────────────
// This is a Server Component. The `await` below runs on the server.
// Next.js will NOT send any HTML to the browser until this Promise resolves.
// That 2s wait IS the TTFB — the browser receives nothing for 2 seconds.
export default async function TtfbBadPage() {
  const data = await fetchDashboardData(); // ← entire HTML blocked here

  return (
    <ScenarioShell
      title="TTFB — Blocking Server Response"
      variant="bad"
      slug="ttfb"
      why={{
        headline: "The server awaits slow data before sending any HTML. The browser receives a blank connection for the full duration — that wait time is your TTFB.",
        points: [
          { text: "The async Server Component awaits fetchDashboardData() before returning JSX." },
          { text: "Next.js holds the HTTP response open until the await resolves — the browser sees 0 bytes during this time." },
          { text: "TTFB = time from request to first HTML byte ≈ server processing time. Here it's 2 000ms." },
          { text: "Everything downstream (CSS, JS, React hydration, FCP) is delayed by this TTFB." },
          { text: "Real causes: unoptimized DB queries, missing cache, cold starts, N+1 fetches, slow external APIs." },
        ],
      }}
      tool={{
        name: "Chrome Network Tab",
        steps: [
          "Open DevTools → Network tab. Enable 'Disable cache'.",
          "Hard-reload (Cmd+Shift+R / Ctrl+Shift+R). Watch for the HTML document request (first item).",
          "Click the HTML document request → open the Timing tab.",
          "Look at the 'Waiting for server response' (TTFB) row — it will show ~2 000ms.",
          "Notice the Waterfall: everything else (CSS, JS, fonts) starts ONLY after the HTML arrives.",
          "Compare with the good version: its TTFB is < 50ms and everything starts much earlier.",
        ],
        lookFor: {
          bad: "TTFB ~2 000ms on the HTML document. The Waterfall shows a long gap at the start before anything loads. Screenshots show blank screen for 2s.",
          good: "TTFB < 50ms. HTML arrives immediately. Slow content streams in asynchronously after the shell.",
        },
      }}
      resources={[
        { label: "TTFB (web.dev)", href: "https://web.dev/articles/ttfb" },
        { label: "Optimize TTFB", href: "https://web.dev/articles/optimize-ttfb" },
        { label: "Next.js streaming", href: "https://nextjs.org/docs/app/building-your-application/routing/loading-ui-and-streaming" },
        { label: "Server-Timing header", href: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Server-Timing" },
        { label: "React cache() for deduplication", href: "https://react.dev/reference/react/cache" },
      ]}
    >
      <div className="flex flex-col gap-5">

        {/* TTFB indicator */}
        <div className="rounded-xl border border-red-900/60 bg-red-950/20 p-5">
          <p className="text-xs font-mono text-red-400 uppercase tracking-wider mb-3">
            Server response — blocked for the full fetch duration
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-3xl font-mono font-bold text-red-400">~2 000ms</p>
              <p className="text-xs text-gray-500 mt-1">TTFB (check Network tab)</p>
            </div>
            <div>
              <p className="text-3xl font-mono font-bold text-red-300">{data.serverMs}ms</p>
              <p className="text-xs text-gray-500 mt-1">server fetch duration</p>
            </div>
            <div>
              <p className="text-3xl font-mono font-bold text-red-200">{data.users.toLocaleString()}</p>
              <p className="text-xs text-gray-500 mt-1">users (arrived late)</p>
            </div>
            <div>
              <p className="text-3xl font-mono font-bold text-red-100">${data.revenue.toLocaleString()}</p>
              <p className="text-xs text-gray-500 mt-1">revenue (arrived late)</p>
            </div>
          </div>
        </div>

        {/* The blocking pattern */}
        <div className="rounded-lg bg-gray-900/60 border border-gray-800 px-4 py-3">
          <p className="text-xs font-mono text-gray-500 mb-2">Why TTFB is high — the blocking await:</p>
          <pre className="text-xs text-red-300 overflow-x-auto">{`// Server Component — runs on the server
export default async function Page() {
  // ↓ Next.js holds the HTTP response open until this resolves
  const data = await fetchDashboardData(); // 2 000ms

  // Only after this line does Next.js start sending HTML bytes
  return <ScenarioShell>...</ScenarioShell>;
}`}</pre>
        </div>

        {/* Network waterfall */}
        <div className="rounded-xl border border-gray-800 bg-gray-900/30 p-4">
          <p className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-3">
            Network waterfall — what you see
          </p>
          <div className="flex flex-col gap-2">
            {[
              { time: "0ms", label: "Browser sends HTTP request", color: "bg-purple-500" },
              { time: "1ms", label: "Server starts processing — begins slow fetch", color: "bg-yellow-500" },
              { time: "2 000ms", label: "Slow fetch resolves → server sends first HTML byte", color: "bg-red-500" },
              { time: "2 010ms", label: "CSS and JS fetches begin (2 010ms after navigation!)", color: "bg-blue-500" },
              { time: "2 200ms+", label: "FCP fires — user finally sees something", color: "bg-orange-500" },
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
