"use client";

import { useState, useEffect } from "react";
import { ScenarioShell } from "@/components/ScenarioShell";

export default function ClsBadPage() {
  const [content, setContent] = useState<string[] | null>(null);
  const [bannerVisible, setBannerVisible] = useState(false);
  const [adVisible, setAdVisible] = useState(false);

  // Simulate content loading after initial render — causes layout shift
  useEffect(() => {
    const t1 = setTimeout(() => {
      setContent([
        "The quick brown fox jumps over the lazy dog.",
        "Performance is a feature, not an afterthought.",
        "Every millisecond of layout shift degrades user experience.",
        "Reserve space for dynamic content to prevent CLS.",
      ]);
    }, 800);

    // Banner pops in and pushes content down — classic CLS source
    const t2 = setTimeout(() => setBannerVisible(true), 1400);

    // Ad injects after content — pushes everything below it down
    const t3 = setTimeout(() => setAdVisible(true), 2000);

    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  function replay() {
    setContent(null);
    setBannerVisible(false);
    setAdVisible(false);
    setTimeout(() => {
      setContent([
        "The quick brown fox jumps over the lazy dog.",
        "Performance is a feature, not an afterthought.",
        "Every millisecond of layout shift degrades user experience.",
        "Reserve space for dynamic content to prevent CLS.",
      ]);
      setTimeout(() => setBannerVisible(true), 600);
      setTimeout(() => setAdVisible(true), 1200);
    }, 100);
  }

  return (
    <ScenarioShell
      title="CLS — Layout Shift Without Reserved Space"
      variant="bad"
      slug="cls"
      why={{
        headline: "Content injected after the initial render pushes existing elements around, accumulating a CLS score.",
        points: [
          { text: "Images and dynamic content without explicit width/height cause layout recalculation when they load." },
          { text: "A banner injected into the top of the page pushes all content below it downward." },
          { text: "An ad slot that appears after content load shifts the surrounding text." },
          { text: "Each shift adds to the cumulative CLS score — Google considers > 0.1 'needs improvement', > 0.25 'poor'." },
          { text: "Users trying to click a link often click the wrong element when it shifts just as they tap." },
        ],
      }}
      tool={{
        name: "Chrome DevTools — Layout Shift Regions",
        steps: [
          "Open DevTools → Rendering tab (More Tools → Rendering if not visible).",
          "Enable 'Layout Shift Regions' — blue overlays will flash on shifted elements.",
          "Click 'Replay' in the demo below and watch the blue flashes.",
          "Open Performance tab, record, then replay. Look for purple 'Layout Shift' markers in the Experience row.",
          "Click a shift marker to see its score and which elements moved.",
          "Check the Live Vitals panel on this page — CLS accumulates as shifts happen.",
        ],
        lookFor: {
          bad: "Blue flashes on text and content as it shifts. CLS score > 0.1 in the Live Vitals panel. Layout Shift markers in the Performance timeline Experience row.",
          good: "No blue flashes. CLS stays at 0 or very close to 0. No Layout Shift markers in the Performance timeline.",
        },
      }}
      resources={[
        { label: "CLS — Cumulative Layout Shift", href: "https://web.dev/articles/cls" },
        { label: "Avoid layout shifts (web.dev)", href: "https://web.dev/articles/avoid-large-layout-shifts" },
        { label: "aspect-ratio CSS (MDN)", href: "https://developer.mozilla.org/en-US/docs/Web/CSS/aspect-ratio" },
        { label: "Skeleton screens pattern", href: "https://web.dev/patterns/theming/skeleton-screens" },
      ]}
    >
      <div className="flex flex-col gap-4">

        <div className="flex items-center justify-between">
          <p className="text-xs font-mono text-red-400 uppercase tracking-wider">
            Layout shifts happening below — watch the content move
          </p>
          <button
            onClick={replay}
            className="text-xs px-3 py-1.5 rounded-lg border border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white transition-colors"
          >
            Replay →
          </button>
        </div>

        {/* Banner that injects and pushes content down */}
        {bannerVisible && (
          <div className="rounded-lg bg-yellow-900/50 border border-yellow-700/50 px-4 py-3 text-sm text-yellow-300">
            ⚠ This banner was injected 1.4s after load — it shifted everything below it downward.
          </div>
        )}

        {/* Main content area — shifts when banner and ad appear */}
        <div className="rounded-xl border border-gray-800 bg-gray-900/40 p-5">
          <p className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-3">Article content</p>

          {/* Image without reserved space — shifts content when it loads */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&q=60"
            alt="Content image — no dimensions reserved"
            className="w-full rounded-lg mb-4 object-cover"
            // No width/height or aspect-ratio — browser can't reserve space
          />

          <div className="flex flex-col gap-3">
            {content
              ? content.map((line, i) => (
                  <p key={i} className="text-sm text-gray-300">{line}</p>
                ))
              : (
                // No skeleton — just nothing, then content pops in
                <div className="h-24 flex items-center justify-center">
                  <p className="text-xs text-gray-600">Loading content…</p>
                </div>
              )}
          </div>
        </div>

        {/* Ad slot without reserved space */}
        {adVisible && (
          <div className="rounded-xl border border-orange-900/50 bg-orange-950/20 px-4 py-6 text-center">
            <p className="text-xs text-orange-400 font-mono">[ Ad injected after content — pushed text below it down ]</p>
          </div>
        )}

        <p className="text-xs text-gray-600 text-center">
          Each shift above adds to your CLS score. Check the Live Vitals panel at the top of this page.
        </p>
      </div>
    </ScenarioShell>
  );
}
