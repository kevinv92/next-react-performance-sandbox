"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { ScenarioShell } from "@/components/ScenarioShell";

export default function ClsGoodPage() {
  const [content, setContent] = useState<string[] | null>(null);
  const [bannerVisible, setBannerVisible] = useState(false);
  const [adVisible, setAdVisible] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => {
      setContent([
        "The quick brown fox jumps over the lazy dog.",
        "Performance is a feature, not an afterthought.",
        "Every millisecond of layout shift degrades user experience.",
        "Reserve space for dynamic content to prevent CLS.",
      ]);
    }, 800);

    const t2 = setTimeout(() => setBannerVisible(true), 1400);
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
      title="CLS — Reserved Space, No Layout Shifts"
      variant="good"
      slug="cls"
      why={{
        headline: "Reserve exact space for every dynamic element before it loads — skeletons, explicit dimensions, and CSS aspect-ratio prevent the browser from re-flowing existing content.",
        points: [
          { text: "next/image with explicit width/height reserves the exact image dimensions before the image loads." },
          { text: "Skeleton placeholders hold the same space as the real content — no shift when content arrives." },
          { text: "The banner uses a reserved space that is always present, so showing/hiding it doesn't shift content." },
          { text: "The ad slot has a fixed min-height — the space is reserved even before the ad loads." },
          { text: "CLS stays at 0 because no content ever moves unexpectedly." },
        ],
      }}
      tool={{
        name: "Chrome DevTools — Layout Shift Regions",
        steps: [
          "Open DevTools → Rendering tab → enable 'Layout Shift Regions'.",
          "Click 'Replay' in the demo — you should see NO blue flashes anywhere.",
          "Open Performance tab, record, then replay. The Experience row should have no Layout Shift markers.",
          "Check the Live Vitals panel — CLS should stay at 0.",
          "Compare the code snippets below with the bad version to understand what changed.",
        ],
        lookFor: {
          bad: "Blue flashes and CLS > 0.1 in Live Vitals.",
          good: "No blue flashes at all. CLS = 0. Experience row in Performance is clean.",
        },
      }}
      resources={[
        { label: "CLS — Cumulative Layout Shift", href: "https://web.dev/articles/cls" },
        { label: "Avoid layout shifts (web.dev)", href: "https://web.dev/articles/avoid-large-layout-shifts" },
        { label: "aspect-ratio CSS (MDN)", href: "https://developer.mozilla.org/en-US/docs/Web/CSS/aspect-ratio" },
        { label: "next/image sizing", href: "https://nextjs.org/docs/app/building-your-application/optimizing/images#sizing" },
      ]}
    >
      <div className="flex flex-col gap-4">

        <div className="flex items-center justify-between">
          <p className="text-xs font-mono text-green-400 uppercase tracking-wider">
            Space reserved — watch: content loads without shifting
          </p>
          <button
            onClick={replay}
            className="text-xs px-3 py-1.5 rounded-lg border border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white transition-colors"
          >
            Replay →
          </button>
        </div>

        {/* Banner with reserved space — visibility toggles but space is always held */}
        <div style={{ minHeight: "48px" }}>
          {bannerVisible ? (
            <div className="rounded-lg bg-green-900/40 border border-green-700/50 px-4 py-3 text-sm text-green-300">
              ✓ Banner appeared — but reserved space was already here, so nothing shifted.
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-gray-800 px-4 py-3 text-xs text-gray-700">
              Banner reserved space (hidden — no content yet)
            </div>
          )}
        </div>

        {/* Main content area */}
        <div className="rounded-xl border border-gray-800 bg-gray-900/40 p-5">
          <p className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-3">Article content</p>

          {/* next/image with explicit dimensions — space reserved before load */}
          <div className="mb-4">
            <Image
              src="https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&q=60"
              alt="Content image — dimensions reserved"
              width={800}
              height={450}
              className="w-full rounded-lg object-cover"
              unoptimized
            />
            <p className="text-xs text-gray-600 mt-1">
              ✓ next/image reserves 800×450 space before the image loads — no shift
            </p>
          </div>

          {/* Skeleton while content loads — same dimensions as real content */}
          <div className="flex flex-col gap-3">
            {content
              ? content.map((line, i) => (
                  <p key={i} className="text-sm text-gray-300">{line}</p>
                ))
              : (
                // Skeleton holds same space as 4 lines of text — no shift on load
                <>
                  {[100, 95, 88, 70].map((w, i) => (
                    <div
                      key={i}
                      className="h-5 rounded bg-gray-800 animate-pulse"
                      style={{ width: `${w}%` }}
                    />
                  ))}
                </>
              )}
          </div>
        </div>

        {/* Ad slot with reserved space */}
        <div style={{ minHeight: "72px" }}>
          {adVisible ? (
            <div className="rounded-xl border border-gray-700 bg-gray-800/30 px-4 py-5 text-center">
              <p className="text-xs text-gray-400 font-mono">
                [ Ad loaded — reserved space was already here, nothing shifted ]
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-gray-800 px-4 py-5 text-center">
              <p className="text-xs text-gray-700">Ad slot reserved (loading…)</p>
            </div>
          )}
        </div>

        {/* Code comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-lg bg-red-950/20 border border-red-900/40 p-4">
            <p className="text-xs font-mono text-red-400 mb-2">Bad — no space reservation</p>
            <pre className="text-xs text-red-300 overflow-x-auto">{`<img src="..." />
// No width/height → browser
// reflows on load → CLS spike`}</pre>
          </div>
          <div className="rounded-lg bg-green-950/20 border border-green-900/40 p-4">
            <p className="text-xs font-mono text-green-400 mb-2">Good — space reserved upfront</p>
            <pre className="text-xs text-green-300 overflow-x-auto">{`<Image
  width={800} height={450}
  // Space reserved before load
  // CLS = 0
/>`}</pre>
          </div>
        </div>
      </div>
    </ScenarioShell>
  );
}
