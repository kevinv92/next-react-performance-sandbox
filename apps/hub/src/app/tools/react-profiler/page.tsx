import Link from "next/link";

export default function ReactProfilerGuide() {
  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-3xl mx-auto px-6 py-16 flex flex-col gap-10">
        <header>
          <Link href="/tools" className="text-xs text-gray-500 hover:text-gray-300">
            ← Tools
          </Link>
          <div className="flex items-center gap-3 mt-4">
            <span className="text-3xl">⚛</span>
            <h1 className="text-3xl font-bold">React DevTools Profiler</h1>
          </div>
          <p className="text-gray-400 mt-2">
            The primary tool for diagnosing React-specific performance problems: which
            components rendered, why, and how long each render took.
          </p>
        </header>

        {/* Install */}
        <Section title="1. Install">
          <p className="text-sm text-gray-400">
            Install the{" "}
            <strong className="text-white">React Developer Tools</strong> browser extension.
            It adds a <code className="text-blue-300">⚛ Components</code> and{" "}
            <code className="text-blue-300">⚛ Profiler</code> tab to DevTools.
          </p>
          <div className="flex gap-3 mt-3">
            <ExtLink href="https://chromewebstore.google.com/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi">
              Chrome Web Store
            </ExtLink>
            <ExtLink href="https://addons.mozilla.org/en-US/firefox/addon/react-devtools/">
              Firefox Add-ons
            </ExtLink>
          </div>
          <Note>
            The extension only activates on pages running React. You&apos;ll see the ⚛
            icon light up in the toolbar.
          </Note>
        </Section>

        {/* Opening */}
        <Section title="2. Open the Profiler">
          <Steps
            steps={[
              "Open Chrome DevTools (F12 or Cmd+Option+I)",
              'Click the ">>" overflow arrow in the DevTools tab bar',
              'Select "⚛ Profiler" from the list',
              'If you see "Profiling not supported", reload the page first',
            ]}
          />
        </Section>

        {/* Recording */}
        <Section title="3. Record a Profile">
          <Steps
            steps={[
              "Click the ● (Record) button — it turns red",
              "Interact with the page (click buttons, type, scroll)",
              "Click ■ (Stop) — the flamegraph appears immediately",
              "Use the ← → arrows in the header to scrub through commits (renders)",
            ]}
          />
          <Note>
            Each &quot;commit&quot; in the profiler = one React render pass. The
            header bar shows all commits as colored rectangles — taller = slower.
          </Note>
        </Section>

        {/* Reading the flamegraph */}
        <Section title="4. Reading the Flamegraph">
          <div className="rounded-lg bg-gray-800 p-4 font-mono text-xs space-y-1 leading-6">
            <div className="text-yellow-300">▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ App (4.2ms)</div>
            <div className="pl-4 text-yellow-200">▓▓▓▓▓▓▓▓ Counter (2.1ms)</div>
            <div className="pl-8 text-gray-500">░░░ StaticCard #1 — did not render</div>
            <div className="pl-8 text-gray-500">░░░ StaticCard #2 — did not render</div>
            <div className="pl-4 text-yellow-200">▓▓▓▓ NotificationList (1.8ms)</div>
          </div>
          <ul className="mt-4 flex flex-col gap-2 text-sm text-gray-400">
            <li>
              <strong className="text-yellow-300">Colored bars</strong> — component rendered this commit. Width = time spent.
            </li>
            <li>
              <strong className="text-gray-500">Gray / &quot;did not render&quot;</strong> — React skipped this component (memo worked, or no change in its subtree).
            </li>
            <li>
              <strong className="text-white">Tall bars</strong> — expensive render. Hover to see exact duration.
            </li>
            <li>
              <strong className="text-white">Wide tree</strong> — many components rendering. Look for ones that shouldn&apos;t be.
            </li>
          </ul>
        </Section>

        {/* Why did this render */}
        <Section title="5. Why Did This Render?">
          <p className="text-sm text-gray-400">
            Click any component bar in the flamegraph. The right panel shows:
          </p>
          <ul className="mt-2 flex flex-col gap-2 text-sm text-gray-400">
            <li>
              <code className="text-blue-300">Props changed</code> — which props changed and their old/new values
            </li>
            <li>
              <code className="text-blue-300">State changed</code> — which useState values changed
            </li>
            <li>
              <code className="text-blue-300">Context changed</code> — which context provider value updated
            </li>
            <li>
              <code className="text-blue-300">Parent rendered</code> — a parent re-rendered and this component has no memo
            </li>
          </ul>
          <Note>
            &quot;Parent rendered&quot; is the most common unexpected cause. Fix it with React.memo on the child.
          </Note>
        </Section>

        {/* Ranked chart */}
        <Section title="6. Ranked Chart">
          <p className="text-sm text-gray-400">
            Switch to the <strong className="text-white">Ranked</strong> tab (next to Flamegraph).
            Components are sorted by self-render time — longest at the top. Use this to find
            the single most expensive component per commit without hunting through the tree.
          </p>
        </Section>

        {/* Settings */}
        <Section title="7. Useful Settings">
          <ul className="flex flex-col gap-2 text-sm text-gray-400">
            <li>
              <strong className="text-white">Record why each component rendered</strong> — enable in Profiler gear icon. Slight overhead but shows the &quot;Why did this render?&quot; panel.
            </li>
            <li>
              <strong className="text-white">Hide components below Xms</strong> — filters out fast components so you focus on slow ones.
            </li>
            <li>
              <strong className="text-white">Highlight updates</strong> — in the Components tab, enable &quot;Highlight updates when components render&quot;. Flash overlay on every DOM update — great for spotting surprise re-renders without recording.
            </li>
          </ul>
        </Section>

        {/* In this sandbox */}
        <Section title="Use in This Sandbox">
          <div className="flex flex-col gap-2">
            {[
              { scenario: "Re-renders", path: "/scenarios/rerenders/bad", what: "See all 6 StaticCards highlighted on every counter click" },
              { scenario: "Expensive Compute", path: "/scenarios/expensive-compute/bad", what: "See tall bars on theme toggle (fibonacci runs needlessly)" },
              { scenario: "Context Thrash", path: "/scenarios/context-thrash/bad", what: "See UserProfile re-rendering when only notifications change" },
            ].map((s) => (
              <Link
                key={s.path}
                href={s.path}
                className="rounded-lg border border-gray-800 bg-gray-800/40 px-4 py-3 hover:border-gray-600 transition-colors"
              >
                <p className="text-sm font-medium text-white">{s.scenario}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.what}</p>
              </Link>
            ))}
          </div>
        </Section>
      </div>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold text-white border-b border-gray-800 pb-2">{title}</h2>
      {children}
    </section>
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

function Note({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-3 rounded-lg bg-blue-950/40 border border-blue-900/40 px-3 py-2 text-xs text-blue-300">
      💡 {children}
    </div>
  );
}

function ExtLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-xs px-3 py-1.5 rounded-lg border border-gray-700 text-gray-300 hover:border-gray-500 hover:text-white transition-colors"
    >
      {children} ↗
    </a>
  );
}
