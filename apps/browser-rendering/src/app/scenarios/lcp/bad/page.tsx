import { ScenarioShell } from "@/components/ScenarioShell";

export default function LcpBadPage() {
  return (
    <ScenarioShell
      title="LCP — Hero Image Without Priority"
      variant="bad"
      slug="lcp"
      why={{
        headline: "An unprioritized hero image has to wait for the full page HTML before the browser knows it exists, pushing LCP to 2–4+ seconds.",
        points: [
          { text: "Browser discovers the image only after parsing the full HTML — no early preload hint." },
          { text: "Image fetch starts late in the waterfall, after CSS and initial JS have already been requested." },
          { text: "LCP fires when the image finally finishes loading and painting — often 2–5× later than necessary." },
          { text: "On slow connections or mobile devices, this easily exceeds the 2.5s 'Good' LCP threshold." },
          { text: "No width/height attributes means the browser can't reserve space, potentially causing CLS too." },
        ],
      }}
      tool={{
        name: "Chrome Network + Lighthouse",
        steps: [
          "Open DevTools → Network tab. Enable 'Disable cache'. Set throttle to 'Slow 3G'.",
          "Hard-reload (Cmd+Shift+R). Watch the waterfall — the hero image request starts late.",
          "Look for the blue LCP timing marker in the filmstrip (if you record with Performance tab).",
          "Run Lighthouse → Performance. Look for 'Largest Contentful Paint' and 'Preload largest contentful paint image' diagnostics.",
          "Compare the time at which the image request initiates vs. the navigation start.",
        ],
        lookFor: {
          bad: "LCP > 2500ms on slow connections. Image fetch starts 300–600ms after navigation. Lighthouse flags 'Preload LCP image' as an opportunity.",
          good: "LCP < 2500ms. Image fetch starts within the first 200ms via <link rel=preload>. Lighthouse shows no LCP preload opportunity.",
        },
      }}
      resources={[
        { label: "Optimize LCP (web.dev)", href: "https://web.dev/articles/optimize-lcp" },
        { label: "LCP — Largest Contentful Paint", href: "https://web.dev/articles/lcp" },
        { label: "Preload critical assets (web.dev)", href: "https://web.dev/articles/preload-critical-assets" },
        { label: "next/image optimization", href: "https://nextjs.org/docs/app/building-your-application/optimizing/images" },
      ]}
    >
      <div className="flex flex-col gap-6">

        <div className="rounded-xl border border-red-900/60 bg-red-950/10 p-4">
          <p className="text-xs font-mono text-red-400 uppercase tracking-wider mb-3">
            Bad: regular &lt;img&gt; tag — no priority, no preload
          </p>
          <div className="rounded-lg bg-gray-900/60 px-4 py-3 mb-4">
            <pre className="text-xs text-red-300 overflow-x-auto">{`// ❌ Plain <img> — browser discovers it during HTML parsing
// No preload, no fetch priority hint
<img
  src="/hero.jpg"
  alt="Hero"
  className="w-full rounded-xl"
/>
// Browser must: parse HTML → discover img src → fetch image
// LCP fires only after the image fully loads and paints`}</pre>
          </div>

          {/* The actual bad image — plain img tag, no priority hint */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200&q=80"
            alt="Hero image — no priority preload"
            className="w-full rounded-xl object-cover"
            style={{ aspectRatio: "16/7" }}
          />
          <p className="text-xs text-gray-500 mt-2">
            This image is fetched with normal priority. The browser discovers it while parsing HTML — after CSS and scripts have already been queued.
          </p>
        </div>

        <div className="rounded-xl border border-gray-800 bg-gray-900/30 p-4">
          <p className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-3">
            Network waterfall — what happens
          </p>
          <div className="flex flex-col gap-2">
            {[
              { time: "0ms", label: "Navigation starts", color: "bg-purple-500" },
              { time: "~150ms", label: "HTML received (TTFB)", color: "bg-blue-500" },
              { time: "~200ms", label: "CSS fetch begins", color: "bg-cyan-500" },
              { time: "~250ms", label: "JS fetch begins", color: "bg-yellow-500" },
              { time: "~300ms+", label: "Image src discovered (HTML parsed here)", color: "bg-orange-500" },
              { time: "~350ms+", label: "Image fetch begins ← late start", color: "bg-red-500" },
              { time: "~1500ms+", label: "Image fully loaded → LCP fires", color: "bg-red-700" },
            ].map((row) => (
              <div key={row.label} className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full shrink-0 ${row.color}`} />
                <span className="text-xs font-mono text-gray-500 w-20 shrink-0">{row.time}</span>
                <span className="text-xs text-gray-400">{row.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ScenarioShell>
  );
}
