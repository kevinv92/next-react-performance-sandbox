import Image from "next/image";
import { ScenarioShell } from "@/components/ScenarioShell";

export default function LcpGoodPage() {
  return (
    <ScenarioShell
      title="LCP — Hero Image With Priority"
      variant="good"
      slug="lcp"
      why={{
        headline: "next/image with priority={true} injects a <link rel='preload'> in the document <head>, letting the browser fetch the image in parallel with CSS — before HTML parsing reaches the img tag.",
        points: [
          { text: "The preload hint goes into <head>, so the browser's preload scanner finds it in the first HTML chunk." },
          { text: "Image fetch starts in parallel with CSS and JS — not after them." },
          { text: "next/image automatically adds fetchpriority='high' to the img element." },
          { text: "Explicit width and height let the browser reserve space, preventing CLS." },
          { text: "LCP fires significantly earlier because the image is ready much sooner." },
        ],
      }}
      tool={{
        name: "Chrome Network + Lighthouse",
        steps: [
          "Open DevTools → Network tab. Enable 'Disable cache'. Set throttle to 'Slow 3G'.",
          "Hard-reload (Cmd+Shift+R). Find the hero image request in the waterfall.",
          "Compare its Initiator column — it should say 'preload' or 'link', not 'img'.",
          "Check the request's Priority column — it should say 'Highest'.",
          "Run Lighthouse → Performance. 'Preload LCP image' should now show as 'Passed'.",
          "View Page Source and search for <link rel='preload'> — Next.js injects it in <head>.",
        ],
        lookFor: {
          bad: "Image request initiated by HTML parser (Initiator: Other/img) with Normal priority. Starts 300ms+ after navigation.",
          good: "Image request initiated by preload hint (Initiator: link). Starts within first 100-200ms. Priority: Highest. Lighthouse passes LCP preload audit.",
        },
      }}
      resources={[
        { label: "Optimize LCP (web.dev)", href: "https://web.dev/articles/optimize-lcp" },
        { label: "next/image with priority", href: "https://nextjs.org/docs/app/api-reference/components/image#priority" },
        { label: "Preload critical assets", href: "https://web.dev/articles/preload-critical-assets" },
        { label: "fetchpriority attribute", href: "https://web.dev/articles/fetch-priority" },
      ]}
    >
      <div className="flex flex-col gap-6">

        <div className="rounded-xl border border-green-900/60 bg-green-950/10 p-4">
          <p className="text-xs font-mono text-green-400 uppercase tracking-wider mb-3">
            Good: next/image with priority={"{true}"}
          </p>
          <div className="rounded-lg bg-gray-900/60 px-4 py-3 mb-4">
            <pre className="text-xs text-green-300 overflow-x-auto">{`// ✓ next/image with priority injects a preload hint in <head>
// Browser finds it in the first HTML bytes — early fetch start
import Image from "next/image";

<Image
  src="/hero.jpg"
  alt="Hero"
  width={1200}
  height={525}
  priority          // ← adds <link rel="preload"> + fetchpriority="high"
  className="rounded-xl"
/>
// LCP fires much earlier — image was fetched in parallel with CSS`}</pre>
          </div>

          {/* next/image with priority — the actual good pattern */}
          <Image
            src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200&q=80"
            alt="Hero image — with priority preload"
            width={1200}
            height={525}
            priority
            className="w-full rounded-xl object-cover"
            unoptimized
          />
          <p className="text-xs text-gray-500 mt-2">
            This image has <code className="text-gray-400">priority</code> set. Next.js injected{" "}
            <code className="text-gray-400">{"<link rel='preload'>"}</code> in the document{" "}
            <code className="text-gray-400">{"<head>"}</code> — view page source to confirm.
          </p>
        </div>

        {/* What Next.js generates */}
        <div className="rounded-xl border border-gray-800 bg-gray-900/30 p-4">
          <p className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-3">
            What Next.js injects into &lt;head&gt;
          </p>
          <div className="rounded-lg bg-gray-800/60 px-4 py-3">
            <pre className="text-xs text-gray-300 overflow-x-auto">{`<!-- Injected by next/image priority — browser fetches this ASAP -->
<link
  rel="preload"
  as="image"
  href="/hero.jpg"
  fetchpriority="high"
/>

<!-- The img tag itself also gets fetchpriority -->
<img
  src="/hero.jpg"
  fetchpriority="high"
  loading="eager"
  decoding="async"
  width="1200"
  height="525"
/>`}</pre>
          </div>
        </div>

        {/* Updated waterfall */}
        <div className="rounded-xl border border-gray-800 bg-gray-900/30 p-4">
          <p className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-3">
            Network waterfall — with priority
          </p>
          <div className="flex flex-col gap-2">
            {[
              { time: "0ms", label: "Navigation starts", color: "bg-purple-500" },
              { time: "~150ms", label: "HTML received — preload scanner reads <head>", color: "bg-blue-500" },
              { time: "~160ms", label: "CSS fetch begins", color: "bg-cyan-500" },
              { time: "~165ms", label: "Image fetch begins ← early start via preload", color: "bg-green-500" },
              { time: "~250ms", label: "JS fetch begins", color: "bg-yellow-500" },
              { time: "~900ms", label: "Image fully loaded → LCP fires (much earlier!)", color: "bg-green-700" },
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
