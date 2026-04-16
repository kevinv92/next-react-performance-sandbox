# React Performance Sandbox

Monorepo for learning React and Next.js performance profiling. Every scenario
ships a **bad** version (with intentional perf problems) and a **good** version
(with the fix applied). The goal is to observe real differences in DevTools.

## Monorepo layout

```
apps/
  hub/         Next.js 15 App Router — 6 React/RSC scenarios (port 3000)
  pages-perf/  Next.js 15 Pages Router — 4 Pages-Router-specific scenarios (port 3001)
packages/
  tsconfig/    Shared TypeScript configs (base.json, nextjs.json)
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

## Profiling tools

- **React DevTools Profiler** — Chrome/Firefox extension. Records renders,
  shows flame graph, highlights which components re-rendered and why.
- **Chrome DevTools → Performance** — Full timeline: scripting, rendering,
  painting. Use to diagnose main-thread blocking and frame drops.
- **Chrome DevTools → Memory** — Heap snapshots. Compare bad vs good list
  scenarios to see DOM node count difference.
- **Chrome DevTools → Coverage** — Shows unused JS on initial load. Use for
  the bundle splitting scenario.
- **Lighthouse** — Automated LCP, CLS, TTI scores. Run on bad vs good data
  fetching pages.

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
