# React Performance Sandbox

A monorepo for learning React and Next.js performance profiling by **doing**, not just reading. Every scenario ships a broken version and a fixed version side-by-side. Each page shows you *why* it's slow, gives you live metrics, and walks you through the exact DevTools steps to observe the problem yourself.

---

## Prerequisites

| Tool | Version | Notes |
|---|---|---|
| Node.js | ≥ 20 | [nvm](https://github.com/nvm-sh/nvm) recommended |
| pnpm | ≥ 9 | `npm install -g pnpm` |
| React DevTools | latest | [Chrome](https://chromewebstore.google.com/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi) / [Firefox](https://addons.mozilla.org/en-US/firefox/addon/react-devtools/) — required for the React Profiler scenarios |

---

## Quick Start

```bash
# 1. Clone / enter the repo
cd next-react-performance-sandbox

# 2. Install all workspace dependencies
pnpm install

# 3. Start all apps
pnpm dev
```

| App | URL | Focus |
|---|---|---|
| Hub (React scenarios + tool guides) | http://localhost:3000 | App Router, React 19, RSC |
| Pages Router scenarios | http://localhost:3001 | Pages Router, GSSP, ISR |
| Browser Rendering (Web Vitals) | http://localhost:3002 | Pipeline, TTFB, LCP, CLS, INP |

---

## Monorepo Structure

```
.
├── apps/
│   ├── hub/               Next.js 15 App Router — 6 React scenarios (port 3000)
│   ├── pages-perf/        Next.js 15 Pages Router — 4 SSR scenarios (port 3001)
│   └── browser-rendering/ Next.js 15 App Router — 5 Web Vitals scenarios (port 3002)
├── packages/
│   └── tsconfig/          Shared TypeScript config (base.json, nextjs.json)
├── turbo.json             Turborepo task pipeline
├── pnpm-workspace.yaml    Workspace definition
└── CLAUDE.md              Project reference for Claude Code
```

### Running a single app

```bash
pnpm --filter @perf-sandbox/hub dev
pnpm --filter @perf-sandbox/pages-perf dev
pnpm --filter @perf-sandbox/browser-rendering dev
```

### Other tasks

```bash
pnpm build        # production build for all apps
pnpm typecheck    # TypeScript check across all packages
pnpm lint         # ESLint across all packages
pnpm clean        # delete all .next / dist folders
```

---

## How to Use a Scenario

Every scenario page has four sections:

```
┌─────────────────────────────────────────────────────────┐
│ [BAD / GOOD badge]  Scenario Title       [Toggle link]  │
├──────────────────────────┬──────────────────────────────┤
│  WHY THIS IS SLOW /      │  PROFILING GUIDE             │
│  WHAT THE FIX DOES       │  Tabs: [React Profiler]      │
│                          │        [CPU Profile] …       │
│  Root cause bullets      │  Step-by-step instructions   │
│                          │  "You should see:" box       │
├──────────────────────────┴──────────────────────────────┤
│  LIVE METRICS  — render counts, timing, DOM node count  │
├─────────────────────────────────────────────────────────┤
│  DEMO  — interactive component with RenderTracker       │
│          badges that flash on every render              │
└─────────────────────────────────────────────────────────┘
```

**Suggested workflow for each scenario:**

1. Open the **Bad** page
2. Open DevTools and follow the steps in the **Profiling Guide** panel
3. Interact with the demo — watch live metrics and render badges
4. Click **See fix →** to load the Good page
5. Repeat the same profiling steps and compare

---

## Scenarios

### App Router — http://localhost:3000

| Scenario | Bad URL | Good URL | Metric to watch | Profiling tool |
|---|---|---|---|---|
| Unnecessary Re-renders | `/scenarios/rerenders/bad` | `/scenarios/rerenders/good` | Wasted renders counter | React Profiler |
| Expensive Computations | `/scenarios/expensive-compute/bad` | `/scenarios/expensive-compute/good` | Compute ms per render | Chrome Performance |
| Large List Rendering | `/scenarios/large-lists/bad` | `/scenarios/large-lists/good` | DOM node count | Chrome Memory |
| Context Thrashing | `/scenarios/context-thrash/bad` | `/scenarios/context-thrash/good` | Wasted renders on UserProfile | React Profiler |
| Bundle Splitting | `/scenarios/bundle-splitting/bad` | `/scenarios/bundle-splitting/good` | Unused JS % on load | Chrome Coverage |
| Data Fetching Waterfall | `/scenarios/data-fetching/bad` | `/scenarios/data-fetching/good` | Server TTFB (ms) | Chrome Network |

#### What each scenario demonstrates

**Unnecessary Re-renders**
Every `StaticCard` re-renders on each counter click even though its props never change. Fix: `React.memo` + `useCallback`. The `RenderTracker` badge inside each card flashes red on wasted renders.

**Expensive Computations**
`slowFib(n)` runs synchronously inside render on every state change — including an unrelated theme toggle. Fix: `useMemo(() => slowFib(n), [n])`. The compute-ms metric drops to ~0ms on theme toggles after the fix.

**Large List Rendering**
10,000 DOM nodes mounted at once — the browser must lay out all of them. Fix: `@tanstack/react-virtual` renders only ~20–30 rows at a time. The DOM node counter shows the difference clearly.

**Context Thrashing**
One monolithic context holds both `user` and `notifications`. Any notification update re-renders `UserProfile` even though it only reads `user`. Fix: split into `UserContext` and `NotificationsContext`.

**Bundle Splitting**
`HeavyChartStatic` is statically imported — its 50ms parse cost runs on every page load even if the chart is never shown. Fix: `next/dynamic` defers the chunk until the user clicks "Load chart". Watch the Network tab for the on-demand chunk request.

**Data Fetching Waterfall**
Three sequential `await` calls in a Server Component: total TTFB = sum of all delays (~1300ms). Fix: `Promise.all` runs them in parallel: total TTFB = slowest request (~600ms).

---

### Pages Router — http://localhost:3001

| Scenario | Bad URL | Good URL | What it teaches |
|---|---|---|---|
| getServerSideProps Waterfall | `/getServerSideProps-bad` | `/getServerSideProps-good` | Sequential vs parallel GSSP fetches — TTFB impact |
| getStaticProps Without ISR | `/getStaticProps-bad` | `/getStaticProps-good` | Full rebuild vs background revalidation |
| Blocking Client Render | `/blocking-render-bad` | `/blocking-render-good` | useEffect fetch leaves page blank — bad LCP + CLS |
| _app.tsx Anti-patterns | `/custom-app-bad` | `/custom-app-good` | getInitialProps on App disables static optimization sitewide |

---

### Browser Rendering — http://localhost:3002

Covers how the browser pipeline works and maps each stage to a Core Web Vital. Every scenario shows a live Web Vitals dashboard (TTFB, FCP, LCP, CLS, INP) so you can see the numbers move as you interact.

| Scenario | Bad URL | Good URL | What it teaches |
|---|---|---|---|
| TTFB — Server Response | `/scenarios/ttfb/bad` | `/scenarios/ttfb/good` | Blocking async RSC vs. streaming with Suspense |
| LCP — Hero Image | `/scenarios/lcp/bad` | `/scenarios/lcp/good` | Plain `<img>` vs `next/image priority` + preload hint |
| CLS — Layout Shifts | `/scenarios/cls/bad` | `/scenarios/cls/good` | Unsized images + injected content vs. reserved space + skeletons |
| INP — Keystroke Lag | `/scenarios/inp/bad` | `/scenarios/inp/good` | Synchronous filter vs. `useDeferredValue` + `startTransition` |
| Heavy CPU / FCP | `/scenarios/heavy-cpu/bad` | `/scenarios/heavy-cpu/good` | Module-scope blocking vs. Web Worker off main thread |

Extra pages:

- `/pipeline` — The 7-stage rendering pipeline (Network → HTML Parse → CSSOM → Render Tree → Layout → Paint → Composite) with bottlenecks, fixes, and DevTools pointers at each stage
- `/metrics` — Live Core Web Vitals dashboard with thresholds, causes, and fixes for every metric

---

## Profiling Tools

In-app guides live at **http://localhost:3000/tools**.

### React DevTools Profiler
Records which components rendered, why, and for how long. Shows a flamegraph per commit (render pass).
- **Install:** Browser extension (Chrome / Firefox)
- **Open:** DevTools → `⚛ Profiler` tab
- **Key feature:** Click any component bar → "Why did this render?" shows props/state/context changes

### Chrome Performance Tab
Full main-thread timeline: scripting, layout, painting, frame rate. The go-to tool for Long Tasks and frame drops.
- **Open:** DevTools → Performance
- **Tip:** Set CPU throttle to 4× to simulate a mid-range phone before recording
- **INP:** The Interactions row shows duration of each click/keypress from event to paint

### Chrome Memory Tab
Heap snapshots for counting DOM nodes and finding memory leaks.
- **Key use:** Compare heap size between the bad list (10k nodes) and virtualized list (~30 nodes)

### Chrome Network Tab
Request waterfall, bundle sizes, TTFB timing.
- **Key use:** Compare TTFB between sequential and parallel data fetching scenarios; check preload hints for LCP

### Chrome Coverage Tab
Shows unused JS/CSS percentage on initial load.
- **Open:** DevTools → `⋮` More tools → Coverage
- **Key use:** Bundle splitting scenario — watch chart code go from red (unused) to absent after dynamic import

### Chrome Rendering Tab
Real-time rendering overlays for diagnosing CLS and paint.
- **Open:** DevTools → `⋮` More tools → Rendering
- **Key use:** Enable "Layout Shift Regions" (blue flashes on shifted elements) for the CLS scenario

### Lighthouse
Automated audits for LCP, CLS, TTFB, INP, TTI, and accessibility. Produces an actionable score with specific fix recommendations.
- **Open:** DevTools → Lighthouse tab → Analyze page load
- **CLI:** `npx lighthouse http://localhost:3002/scenarios/lcp/bad --view`
- **Tip:** Run in incognito to avoid extension interference; use Desktop throttling for local testing

### Node.js Inspector
Profile server-side code with the same Chrome DevTools UI connected to the Node process.
```bash
# Start with inspector
NODE_OPTIONS='--inspect' pnpm --filter @perf-sandbox/hub dev

# Then open in Chrome:
# chrome://inspect → Remote Target → click "inspect"
```

### clinic.js (Flamegraphs)
```bash
npm install -g clinic
clinic flame -- node node_modules/.bin/next start
```
Opens an interactive HTML flamegraph. Wider bar = more CPU time.

---

## Adding a New Scenario

### New scenario in an existing app

Create two pages following the pattern:

```
apps/hub/src/app/scenarios/<slug>/bad/page.tsx
apps/hub/src/app/scenarios/<slug>/good/page.tsx
```

Use `ScenarioLayout` from `@/components/scenario/ScenarioLayout` and add the slug to the list in `src/app/page.tsx`.

For `browser-rendering`, use `ScenarioShell` from `@/components/ScenarioShell` instead.

### New standalone app

```bash
cd apps
npx create-next-app@latest my-scenario \
  --typescript --tailwind --eslint --app \
  --src-dir --no-turbopack \
  --import-alias "@/*" --yes
```

Then:
1. Rename `"name"` in `package.json` to `@perf-sandbox/my-scenario`
2. Add `"@perf-sandbox/tsconfig": "workspace:*"` to `devDependencies`
3. Extend `@perf-sandbox/tsconfig/nextjs.json` in `tsconfig.json`
4. Set a unique port in the `dev` script (3003, 3004, …)
5. Run `pnpm install` from the root

---

## Stack

| Package | Role |
|---|---|
| Next.js 15 | App Router (hub, browser-rendering) + Pages Router (pages-perf) |
| React 19 | UI + hooks (useDeferredValue, useTransition, Suspense streaming) |
| TypeScript 5 | Type safety across all apps |
| Tailwind CSS 4 | Styling |
| @tanstack/react-virtual | Virtualization (large-lists scenario) |
| Turborepo | Task orchestration (`dev`, `build`, `typecheck`, `lint`) |
| pnpm workspaces | Monorepo package management |
