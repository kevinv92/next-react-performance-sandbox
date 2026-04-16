# React Performance Sandbox

Monorepo for learning React and Next.js performance profiling. Every scenario
ships a **bad** version (with intentional perf problems) and a **good** version
(with the fix applied). The goal is to observe real differences in DevTools.

## Monorepo layout

```
apps/
  hub/               Next.js 15 App Router — 6 React/RSC scenarios (port 3000)
  pages-perf/        Next.js 15 Pages Router — 4 Pages-Router-specific scenarios (port 3001)
  browser-rendering/ Next.js 15 App Router — 5 browser rendering / Web Vitals scenarios (port 3002)
packages/
  tsconfig/          Shared TypeScript configs (base.json, nextjs.json)
```

## Quick start

```bash
pnpm install
pnpm dev          # starts all apps via Turborepo
```

Or run a single app:

```bash
pnpm --filter @perf-sandbox/hub dev
pnpm --filter @perf-sandbox/pages-perf dev
pnpm --filter @perf-sandbox/browser-rendering dev
```

## Scenarios

### `apps/hub` — App Router (port 3000)

| Scenario | Bad path | Good path | What to measure |
|---|---|---|---|
| Unnecessary Re-renders | `/scenarios/rerenders/bad` | `/scenarios/rerenders/good` | React DevTools Profiler — flame graph |
| Expensive Computations | `/scenarios/expensive-compute/bad` | `/scenarios/expensive-compute/good` | Chrome Perf — scripting blocks |
| Large List Rendering | `/scenarios/large-lists/bad` | `/scenarios/large-lists/good` | DOM node count, Memory heap |
| Context Thrashing | `/scenarios/context-thrash/bad` | `/scenarios/context-thrash/good` | React DevTools Profiler |
| Bundle Splitting | `/scenarios/bundle-splitting/bad` | `/scenarios/bundle-splitting/good` | Network tab — chunk sizes |
| Data Fetching Waterfall | `/scenarios/data-fetching/bad` | `/scenarios/data-fetching/good` | TTFB, Network waterfall |

### `apps/pages-perf` — Pages Router (port 3001)

| Scenario | Bad path | Good path | What to measure |
|---|---|---|---|
| getServerSideProps waterfall | `/getServerSideProps-bad` | `/getServerSideProps-good` | TTFB |
| getStaticProps without ISR | `/getStaticProps-bad` | `/getStaticProps-good` | Build time, staleness |
| Client-side fetch (useEffect) | `/blocking-render-bad` | `/blocking-render-good` | LCP, CLS, Network |
| _app.tsx anti-patterns | `/custom-app-bad` | `/custom-app-good` | Navigation delay |

### `apps/browser-rendering` — App Router (port 3002)

| Scenario | Bad path | Good path | What to measure |
|---|---|---|---|
| TTFB — Slow Server Response | `/scenarios/ttfb/bad` | `/scenarios/ttfb/good` | Network tab TTFB timing; streaming vs blocking |
| LCP — Hero Image | `/scenarios/lcp/bad` | `/scenarios/lcp/good` | Network tab; preload scanner; Lighthouse LCP |
| CLS — Layout Shifts | `/scenarios/cls/bad` | `/scenarios/cls/good` | DevTools Rendering → Layout Shift Regions |
| INP — Keystroke Lag | `/scenarios/inp/bad` | `/scenarios/inp/good` | Performance Interactions row; Live INP metric |
| Heavy CPU / FCP | `/scenarios/heavy-cpu/bad` | `/scenarios/heavy-cpu/good` | Long Tasks; FCP timing; Web Worker |

Extra pages in `browser-rendering`:

- `/pipeline` — 7-stage rendering pipeline explainer (Network → Composite) with bottlenecks, fixes, and DevTools tips per stage
- `/metrics` — Live Core Web Vitals dashboard with deep-dives on TTFB/FCP/LCP/CLS/INP

## Profiling tools

- **React DevTools Profiler** — Chrome/Firefox extension. Records renders,
  shows flame graph, highlights which components re-rendered and why.
- **Chrome DevTools → Performance** — Full timeline: scripting, rendering,
  painting. Use to diagnose main-thread blocking and frame drops. Also covers
  the Interactions row for INP measurement.
- **Chrome DevTools → Memory** — Heap snapshots. Compare bad vs good list
  scenarios to see DOM node count difference.
- **Chrome DevTools → Coverage** — Shows unused JS on initial load. Use for
  the bundle splitting scenario.
- **Chrome DevTools → Network** — Request waterfall, TTFB timing, bundle sizes.
  Critical for TTFB and LCP scenarios.
- **Chrome DevTools → Rendering** — Enable "Layout Shift Regions" to see CLS
  shift overlays in real time.
- **Lighthouse** — Automated LCP, CLS, TTFB, INP scores + actionable audits.
  Run from DevTools → Lighthouse tab or via `npx lighthouse`.

## Adding a new scenario app

```bash
cd apps
npx create-next-app@latest my-scenario --typescript --tailwind --eslint --app --src-dir --no-turbopack --import-alias "@/*" --yes
```

Then update `package.json` name to `@perf-sandbox/my-scenario`, extend
`@perf-sandbox/tsconfig/nextjs.json` in tsconfig, and pick an available port.

## Stack

- Next.js 15 (both App Router and Pages Router)
- React 19
- TypeScript 5
- Tailwind CSS 4
- @tanstack/react-virtual (virtualization)
- Turborepo (task orchestration)
- pnpm workspaces
