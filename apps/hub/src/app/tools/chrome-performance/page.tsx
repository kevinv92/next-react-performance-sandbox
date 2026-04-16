import Link from "next/link";

export default function ChromePerformanceGuide() {
  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-3xl mx-auto px-6 py-16 flex flex-col gap-10">
        <header>
          <Link href="/tools" className="text-xs text-gray-500 hover:text-gray-300">
            ← Tools
          </Link>
          <div className="flex items-center gap-3 mt-4">
            <span className="text-3xl">⏱</span>
            <h1 className="text-3xl font-bold">Chrome DevTools</h1>
          </div>
          <p className="text-gray-400 mt-2">
            Four panels — Performance, Memory, Network, Coverage — that together give you a
            complete picture of page load, runtime cost, and bundle efficiency.
          </p>
        </header>

        {/* ── Performance / CPU ── */}
        <Section id="performance" title="Performance Tab — CPU Profiler">
          <p className="text-sm text-gray-400">
            Records a full timeline of the main thread: JavaScript execution, style
            recalculation, layout, painting, and compositing. The primary tool for finding
            long tasks and frame drops.
          </p>

          <SubSection title="Setup">
            <Steps steps={[
              "Open DevTools (F12). Click the Performance tab.",
              "Click ⚙ (gear icon) → set CPU throttling to 4× slowdown to simulate a mid-range phone.",
              "Click the ● Record button (or Ctrl+E).",
              "Interact with the page — click buttons, scroll, type.",
              "Click ■ Stop. Wait for the profile to process.",
            ]} />
          </SubSection>

          <SubSection title="Reading the Timeline">
            <div className="rounded-lg bg-gray-800 p-4 font-mono text-xs space-y-1.5">
              <div><span className="text-blue-400">Frames: </span><span className="text-green-400">████</span><span className="text-green-400">████</span><span className="text-red-400">████████</span><span className="text-green-400">████</span><span className="text-gray-500"> ← red = dropped frame</span></div>
              <div><span className="text-yellow-400">Main: </span><span className="text-yellow-300">█ Task ██████ Long Task ▲ █ Task</span></div>
              <div className="pl-6 text-yellow-200">  └── Scripting (JS) ──────────────</div>
              <div className="pl-6 text-purple-300">  └── Rendering (style/layout)</div>
              <div className="pl-6 text-green-300">  └── Painting / Compositing</div>
            </div>
            <ul className="mt-3 flex flex-col gap-2 text-sm text-gray-400">
              <li><strong className="text-red-400">Long Task (red triangle)</strong> — any task &gt;50ms. Blocks the main thread; user input is unresponsive during it.</li>
              <li><strong className="text-yellow-300">Scripting (yellow)</strong> — JavaScript execution. Look for deep stacks under a Long Task.</li>
              <li><strong className="text-purple-300">Rendering (purple)</strong> — style recalculation + layout. Tall purple = large DOM being reflowed.</li>
              <li><strong className="text-green-300">Painting (green)</strong> — pixels written to screen. Usually small unless layers are huge.</li>
              <li><strong className="text-red-300">Dropped frames</strong> — red in the Frames bar. Target 60 fps (16.7ms/frame) or 30 fps (33ms/frame).</li>
            </ul>
          </SubSection>

          <SubSection title="Flame Chart vs Bottom-Up vs Call Tree">
            <ul className="flex flex-col gap-2 text-sm text-gray-400">
              <li><strong className="text-white">Flame Chart</strong> — x-axis = time, y-axis = call depth. Use to see the sequence of calls.</li>
              <li><strong className="text-white">Bottom-Up</strong> — shows where total CPU time was spent (aggregated across the recording). Start here to find the hottest function.</li>
              <li><strong className="text-white">Call Tree</strong> — top-down breakdown. Shows which top-level calls consumed the most time.</li>
              <li><strong className="text-white">Event Log</strong> — all events sorted by timestamp. Good for finding the exact moment something started.</li>
            </ul>
          </SubSection>

          <div className="rounded-lg bg-blue-950/40 border border-blue-900/40 px-3 py-2 text-xs text-blue-300">
            💡 Use the Performance Insights panel (next to Performance) for automated LCP, INP,
            and layout shift annotations directly in the timeline.
          </div>
        </Section>

        {/* ── Memory ── */}
        <Section id="memory" title="Memory Tab — Heap Snapshots">
          <p className="text-sm text-gray-400">
            Take a snapshot of the JS heap to count DOM nodes, find retained objects,
            and diagnose memory leaks.
          </p>

          <SubSection title="Compare two snapshots (before/after)">
            <Steps steps={[
              'Open DevTools → Memory tab.',
              'Select "Heap snapshot" → click "Take snapshot". This is your baseline.',
              'Interact with the page (e.g., render the bad large list).',
              'Take another snapshot.',
              'In the dropdown at the top of the snapshot panel select "Comparison".',
              'Look at the Delta column — large positive numbers = new retained objects.',
            ]} />
          </SubSection>

          <SubSection title="Count DOM nodes">
            <Steps steps={[
              'Take a snapshot.',
              'In the Class filter, search for "Detached".',
              '"Detached HTMLDivElement" (etc.) = DOM nodes removed from the page but still referenced by JS — a leak.',
              'To see total live DOM nodes: open DevTools Console and run: document.querySelectorAll("*").length',
            ]} />
          </SubSection>

          <div className="rounded-lg bg-blue-950/40 border border-blue-900/40 px-3 py-2 text-xs text-blue-300">
            💡 For the large-lists scenario: take a snapshot with the bad version loaded, note
            the DOM node count, then compare with the virtualized version — you&apos;ll see ~99%
            fewer nodes.
          </div>
        </Section>

        {/* ── Network ── */}
        <Section id="network" title="Network Tab — Waterfall">
          <p className="text-sm text-gray-400">
            Shows every network request, its size, and timing. Use for bundle analysis and
            data-fetching waterfall diagnosis.
          </p>

          <SubSection title="Key columns">
            <ul className="flex flex-col gap-2 text-sm text-gray-400">
              <li><strong className="text-white">Waterfall</strong> — horizontal bars showing when each request started and finished. Sequential gaps = waterfall.</li>
              <li><strong className="text-white">Size</strong> — transferred size (gzipped). Click a JS file → Preview to see the bundle content.</li>
              <li><strong className="text-white">TTFB (Time to First Byte)</strong> — visible in the Timing tab of a request. Server processing time before the first byte arrives.</li>
              <li><strong className="text-white">Initiator</strong> — what triggered the request. Shows the call stack that caused a fetch.</li>
            </ul>
          </SubSection>

          <SubSection title="Bundle analysis">
            <Steps steps={[
              "Disable cache: check the Disable cache checkbox.",
              "Reload (Ctrl+Shift+R).",
              "Filter by JS. Sort by Size.",
              "Look for large chunks. Click one → Preview to see what's inside.",
              'Run `next build` locally and check the output — Next.js prints route sizes.',
              'For detailed treemapping: run `ANALYZE=true next build` after installing @next/bundle-analyzer.',
            ]} />
          </SubSection>
        </Section>

        {/* ── Coverage ── */}
        <Section id="coverage" title="Coverage Tab — Unused JS/CSS">
          <p className="text-sm text-gray-400">
            Shows what percentage of each JS and CSS file was actually executed on initial load.
            High unused % = code that should be code-split.
          </p>

          <SubSection title="How to use">
            <Steps steps={[
              "DevTools → More tools (⋮) → Coverage.",
              'Click the ● Reload button in the Coverage panel (not the browser reload).',
              "Wait for the page to fully load and stop recording.",
              "Look at the Usage column — high unused % on large JS files = opportunity.",
              "Click any file to open it in Sources. Red lines = never executed. Green = executed.",
              "For next.js apps: every page chunk should show low unused % — dynamic import chunks that never loaded show high unused.",
            ]} />
          </SubSection>

          <div className="rounded-lg bg-blue-950/40 border border-blue-900/40 px-3 py-2 text-xs text-blue-300">
            💡 The bundle-splitting scenario is designed specifically for Coverage. Load the bad
            version and the good version and compare the initial JS unused %.
          </div>
        </Section>
      </div>
    </main>
  );
}

function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold text-white border-b border-gray-800 pb-2">{title}</h2>
      {children}
    </section>
  );
}

function SubSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold text-gray-300">{title}</h3>
      {children}
    </div>
  );
}

function Steps({ steps }: { steps: string[] }) {
  return (
    <ol className="flex flex-col gap-2">
      {steps.map((s, i) => (
        <li key={i} className="flex items-start gap-3 text-sm text-gray-400">
          <span className="shrink-0 w-5 h-5 rounded-full bg-gray-800 text-gray-500 text-xs flex items-center justify-center font-mono">
            {i + 1}
          </span>
          {s}
        </li>
      ))}
    </ol>
  );
}
