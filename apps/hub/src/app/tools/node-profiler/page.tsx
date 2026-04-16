import Link from "next/link";

export default function NodeProfilerGuide() {
  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-3xl mx-auto px-6 py-16 flex flex-col gap-10">
        <header>
          <Link href="/tools" className="text-xs text-gray-500 hover:text-gray-300">
            ← Tools
          </Link>
          <div className="flex items-center gap-3 mt-4">
            <span className="text-3xl">🔍</span>
            <h1 className="text-3xl font-bold">Node.js Inspector & Flamegraphs</h1>
          </div>
          <p className="text-gray-400 mt-2">
            Profile server-side code — getServerSideProps, Server Components, middleware,
            API routes — using Chrome DevTools connected to the Node.js process.
          </p>
        </header>

        {/* Node Inspector */}
        <Section title="1. Node.js Inspector (Built-in)">
          <p className="text-sm text-gray-400">
            Node.js ships with a V8 inspector that exposes the same CPU profiler Chrome uses for
            browser code. You connect Chrome DevTools to the running Node process over a WebSocket.
          </p>

          <SubSection title="Start the dev server with --inspect">
            <CodeBlock>{`# From the monorepo root:
NODE_OPTIONS='--inspect' pnpm --filter @perf-sandbox/hub dev

# Or for the Pages Router app:
NODE_OPTIONS='--inspect' pnpm --filter @perf-sandbox/pages-perf dev`}</CodeBlock>
            <p className="text-sm text-gray-400 mt-2">
              You&apos;ll see: <code className="text-green-400">Debugger listening on ws://127.0.0.1:9229/...</code>
            </p>
          </SubSection>

          <SubSection title="Connect Chrome DevTools">
            <Steps steps={[
              'Open a new Chrome tab and navigate to: chrome://inspect',
              'Under "Remote Target" you should see the Next.js Node process.',
              'Click "inspect" — a DevTools window opens connected to Node.',
              'Go to the Profiler tab (or Memory / Sources).',
            ]} />
          </SubSection>

          <SubSection title="Record a CPU profile for a server route">
            <Steps steps={[
              'In the Node DevTools window, click the Profiler tab.',
              'Click "Start" to begin recording.',
              'In another tab, load a server-side page (e.g., /scenarios/data-fetching/bad).',
              'Click "Stop" in the profiler.',
              'The CPU profile appears. Click any function to see its call stack.',
              'Look for time spent in your route handlers vs. framework overhead.',
            ]} />
          </SubSection>

          <Note>
            --inspect-brk pauses execution on the first line, letting you set breakpoints before
            any code runs. Use it to profile module initialization (e.g., slow imports).
          </Note>
        </Section>

        {/* V8 --prof */}
        <Section title="2. V8 CPU Profiler (--prof)">
          <p className="text-sm text-gray-400">
            The V8 <code className="text-yellow-300">--prof</code> flag writes a detailed tick-by-tick
            log that can be processed into a human-readable summary or a flamegraph.
          </p>

          <SubSection title="Profile a production build">
            <CodeBlock>{`# Build first
pnpm --filter @perf-sandbox/hub build

# Run with profiling (creates a isolate-*.log file)
NODE_OPTIONS='--prof' pnpm --filter @perf-sandbox/hub start

# Make requests (load a few pages), then Ctrl+C

# Process the log into a readable summary
node --prof-process isolate-*.log > profile.txt
cat profile.txt`}</CodeBlock>
          </SubSection>

          <SubSection title="Reading --prof-process output">
            <ul className="flex flex-col gap-2 text-sm text-gray-400">
              <li><strong className="text-white">[JavaScript]</strong> — time spent in your application code</li>
              <li><strong className="text-white">[C++]</strong> — time in V8 internals (usually I/O, GC)</li>
              <li><strong className="text-white">ticks column</strong> — CPU ticks spent in that function (higher = hotter)</li>
              <li><strong className="text-white">Bottom section</strong> — sorted by total self time. The top entries are your hotspots.</li>
            </ul>
          </SubSection>
        </Section>

        {/* clinic.js */}
        <Section title="3. clinic.js — Visual Flamegraphs">
          <p className="text-sm text-gray-400">
            <code className="text-yellow-300">clinic</code> wraps Node.js profiling into an interactive
            HTML flamegraph. Much easier to read than raw --prof output.
          </p>

          <SubSection title="Install">
            <CodeBlock>{`npm install -g clinic
# or
pnpm add -g clinic`}</CodeBlock>
          </SubSection>

          <SubSection title="Profile a Next.js production server">
            <CodeBlock>{`# Build first
pnpm --filter @perf-sandbox/hub build

# Run clinic flame on the Next.js server
clinic flame -- node node_modules/.bin/next start

# Load pages in your browser while clinic runs, then Ctrl+C
# clinic opens the flamegraph HTML automatically`}</CodeBlock>
          </SubSection>

          <SubSection title="Reading a flamegraph">
            <div className="rounded-lg bg-gray-800 p-4 font-mono text-xs space-y-1">
              <div className="text-red-400">████████████████████████████████ renderToHTML (hot)</div>
              <div className="pl-4 text-orange-300">████████████████ generateStaticParams</div>
              <div className="pl-8 text-yellow-300">████████ db.query (your code)</div>
              <div className="pl-8 text-gray-500">████ serialize</div>
              <div className="pl-4 text-orange-300">████████ React.renderToString</div>
              <div className="pl-8 text-yellow-300">████ MyComponent</div>
            </div>
            <ul className="mt-3 flex flex-col gap-2 text-sm text-gray-400">
              <li><strong className="text-red-400">Wider bar = more CPU time</strong> — the wider a function, the more total time it consumed.</li>
              <li><strong className="text-white">Plateau at the top</strong> — a function that takes a long time without calling others = a hotspot.</li>
              <li><strong className="text-white">Tall stack</strong> — many nested calls. Usually framework overhead; look for your code near the top.</li>
            </ul>
          </SubSection>

          <SubSection title="clinic doctor — automated diagnostics">
            <CodeBlock>{`clinic doctor -- node node_modules/.bin/next start`}</CodeBlock>
            <p className="text-sm text-gray-400 mt-2">
              Runs a suite of checks and produces a report identifying: event loop lag,
              I/O bottlenecks, GC pressure, and CPU saturation.
            </p>
          </SubSection>
        </Section>

        {/* 0x */}
        <Section title="4. 0x — Single-command Flamegraphs">
          <p className="text-sm text-gray-400">
            <code className="text-yellow-300">0x</code> is a simpler alternative to clinic for
            generating flamegraphs with a single command.
          </p>

          <SubSection title="Usage">
            <CodeBlock>{`npx 0x -- node node_modules/.bin/next start
# Load pages, then Ctrl+C — opens flamegraph HTML`}</CodeBlock>
          </SubSection>
        </Section>

        {/* Next.js specific */}
        <Section title="5. Next.js-Specific Profiling">
          <SubSection title="Build profiling (slow builds)">
            <CodeBlock>{`# Outputs a Chrome-loadable .cpuprofile in .next/
NEXT_CPU_PROF=1 pnpm --filter @perf-sandbox/hub build

# Open the profile:
# Chrome DevTools → Performance → Load profile (⬆ icon) → select .cpuprofile`}</CodeBlock>
          </SubSection>

          <SubSection title="Server-Timing header (built-in)">
            <p className="text-sm text-gray-400">
              In dev mode, Next.js adds a{" "}
              <code className="text-green-400">Server-Timing</code> response header to every
              page. Open DevTools → Network → click the page request → Headers tab →
              look for <code className="text-green-400">Server-Timing:</code>. It shows
              time spent in each phase (db, render, etc.).
            </p>
          </SubSection>

          <SubSection title="--experimental-cpu-prof (runtime profiling)">
            <CodeBlock>{`# Profile the running server process for 5 seconds
NODE_ENV=production node --cpu-prof node_modules/.bin/next start
# Produces a .cpuprofile file you can open in Chrome DevTools Performance tab`}</CodeBlock>
          </SubSection>
        </Section>

        {/* Scenarios */}
        <Section title="Use in This Sandbox">
          <p className="text-sm text-gray-400">Apply these tools to the server-side scenarios:</p>
          <div className="flex flex-col gap-2 mt-1">
            {[
              { scenario: "getServerSideProps Waterfall (Pages Router)", href: "http://localhost:3001/getServerSideProps-bad", what: "See ~1300ms TTFB; profile shows sequential await chain" },
              { scenario: "Data Fetching Waterfall (App Router)", href: "/scenarios/data-fetching/bad", what: "Compare Server-Timing header between bad and good" },
            ].map((s) => (
              <Link
                key={s.scenario}
                href={s.href}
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
    <section className="flex flex-col gap-4">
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

function CodeBlock({ children }: { children: React.ReactNode }) {
  return (
    <pre className="rounded-lg bg-gray-800 px-4 py-3 text-xs text-green-300 font-mono overflow-x-auto leading-relaxed">
      {children}
    </pre>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-2 rounded-lg bg-blue-950/40 border border-blue-900/40 px-3 py-2 text-xs text-blue-300">
      💡 {children}
    </div>
  );
}
