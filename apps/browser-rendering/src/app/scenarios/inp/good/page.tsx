"use client";

import { useState, useMemo, useDeferredValue } from "react";
import { ScenarioShell } from "@/components/ScenarioShell";

const ALL_ITEMS = Array.from({ length: 5_000 }, (_, i) => ({
  id: i,
  name: `Contact ${i.toString().padStart(4, "0")} — ${["Alice", "Bob", "Carol", "Dave", "Eve", "Frank"][i % 6]} ${["Smith", "Jones", "Garcia", "Lee", "Patel", "Nguyen"][i % 6]}`,
  email: `user${i}@example.com`,
}));

function filterContacts(query: string) {
  if (!query) return ALL_ITEMS.slice(0, 50);
  return ALL_ITEMS.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.email.toLowerCase().includes(query.toLowerCase())
  );
}

export default function InpGoodPage() {
  const [query, setQuery] = useState("");

  // useDeferredValue tells React: the value passed here is low priority.
  // React renders the input update first (high priority — the character appears immediately),
  // then re-renders with the deferred value to update the filtered list (low priority).
  const deferredQuery = useDeferredValue(query);

  // This filter runs with the DEFERRED query, so it never blocks the keystroke render.
  const results = useMemo(() => filterContacts(deferredQuery), [deferredQuery]);

  // isPending is true while the deferred update is still computing
  const isStale = query !== deferredQuery;


  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    // setQuery updates immediately — the input shows the character right away.
    setQuery(value);
    // No blocking work here. The filter runs in a deferred render via useDeferredValue.
  }

  return (
    <ScenarioShell
      title="INP — Deferred Filter, Instant Input"
      variant="good"
      slug="inp"
      why={{
        headline: "useDeferredValue splits the render into two priorities: the input updates immediately (high priority), the expensive filter runs after (low priority).",
        points: [
          { text: "setQuery runs in the normal (high-priority) render — the character appears in the input immediately." },
          { text: "deferredQuery lags one render behind query — the filter always uses the previous value while the new one renders." },
          { text: "React schedules the deferred render as a low-priority background task, yielding to user input first." },
          { text: "The list shows a stale result briefly (dimmed) while the new filter computes — a deliberate trade-off for responsiveness." },
          { text: "INP drops to < 50ms because the event handler and its immediate render do no expensive work." },
        ],
      }}
      tool={{
        name: "Chrome Performance Tab + INP measurement",
        steps: [
          "Open DevTools → Performance tab. Set CPU throttle to 4× slowdown.",
          "Click ● Record. Type the same query you used in the bad version.",
          "Stop recording. Compare the Interactions row to the bad version.",
          "Each keypress interaction should be < 50ms. The filter update appears as a separate, later task.",
          "Notice the React rendering work is split into two tasks: one small (input) and one larger but separate (list) task.",
          "INP in the Live Vitals panel should stay in the 'Good' range.",
        ],
        lookFor: {
          bad: "Interaction bars > 200ms. Characters feel laggy. INP grows with each keypress.",
          good: "Interaction bars < 50ms. Characters appear instantly. The list may briefly show stale results but the input never freezes.",
        },
      }}
      resources={[
        { label: "useDeferredValue (React docs)", href: "https://react.dev/reference/react/useDeferredValue" },
        { label: "useTransition (React docs)", href: "https://react.dev/reference/react/useTransition" },
        { label: "Optimize INP", href: "https://web.dev/articles/optimize-inp" },
        { label: "React 18 concurrent features", href: "https://react.dev/blog/2022/03/29/react-v18" },
        { label: "scheduler.yield() — future API", href: "https://developer.chrome.com/blog/scheduler-yield-origin-trial/" },
      ]}
    >
      <div className="flex flex-col gap-5">

        {/* Metrics */}
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl border border-green-900/50 bg-green-950/20 p-4">
            <p className="text-2xl font-mono font-bold text-green-400">
              {isStale ? "stale" : "fresh"}
            </p>
            <p className="text-xs text-gray-500 mt-1">list state</p>
          </div>
          <div className="rounded-xl border border-blue-900/50 bg-blue-950/20 p-4">
            <p className="text-2xl font-mono font-bold text-blue-400">{results.length}</p>
            <p className="text-xs text-gray-500 mt-1">filtered results</p>
          </div>
          <div className="rounded-xl border border-gray-800 bg-gray-900/40 p-4">
            <p className="text-2xl font-mono font-bold text-gray-400">{ALL_ITEMS.length.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">total items</p>
          </div>
        </div>

        {/* Search input */}
        <div>
          <label className="text-xs font-mono text-gray-500 uppercase tracking-wider block mb-2">
            Contact search (type quickly — input stays responsive)
          </label>
          <input
            value={query}
            onChange={handleChange}
            placeholder="Type to search contacts…"
            className="w-full px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-600 focus:outline-none focus:border-green-600 transition-colors font-mono"
          />
          {isStale && (
            <p className="text-xs text-yellow-600 mt-1">
              List updating… (deferred render in progress)
            </p>
          )}
        </div>

        {/* How it works */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-lg bg-gray-900/60 border border-gray-800 px-4 py-3">
            <p className="text-xs font-mono text-green-400 mb-2">useDeferredValue pattern:</p>
            <pre className="text-xs text-green-300 overflow-x-auto">{`const [query, setQuery] = useState("");

// deferredQuery lags one render behind query
// React uses it for the expensive work
const deferredQuery = useDeferredValue(query);

// Runs with deferred value — never blocks keystrokes
const results = useMemo(
  () => filterContacts(deferredQuery),
  [deferredQuery]
);

function handleChange(e) {
  setQuery(e.target.value); // fast render — just the input
  // No blocking work here at all
}`}</pre>
          </div>

          <div className="rounded-lg bg-gray-900/60 border border-gray-800 px-4 py-3">
            <p className="text-xs font-mono text-blue-400 mb-2">Alternative: startTransition:</p>
            <pre className="text-xs text-blue-300 overflow-x-auto">{`const [query, setQuery] = useState("");
const [results, setResults] = useState([]);
const [isPending, startTransition] = useTransition();

function handleChange(e) {
  const value = e.target.value;
  setQuery(value);  // high priority — instant

  startTransition(() => {
    // low priority — can be interrupted
    setResults(filterContacts(value));
  });
}`}</pre>
            <p className="text-xs text-gray-500 mt-2">
              Use <code className="text-blue-400">startTransition</code> when you need{" "}
              <code className="text-blue-400">isPending</code> to show a loading state.
            </p>
          </div>
        </div>

        {/* Results */}
        <div className="rounded-xl border border-gray-800 bg-gray-900/30 overflow-hidden">
          <div className="px-4 py-2 border-b border-gray-800 flex items-center justify-between">
            <p className="text-xs font-mono text-gray-500">Results</p>
            <p className="text-xs text-gray-600">{results.length} of {ALL_ITEMS.length.toLocaleString()}</p>
          </div>
          <div className={`max-h-56 overflow-y-auto divide-y divide-gray-800 transition-opacity ${isStale ? "opacity-50" : "opacity-100"}`}>
            {results.slice(0, 30).map((c) => (
              <div key={c.id} className="px-4 py-2 flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-gray-700 flex items-center justify-center text-xs font-mono text-gray-400 shrink-0">
                  {c.name[8]}
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-gray-200 truncate">{c.name}</p>
                  <p className="text-xs text-gray-500 truncate">{c.email}</p>
                </div>
              </div>
            ))}
            {results.length > 30 && (
              <div className="px-4 py-2 text-xs text-gray-600">
                +{results.length - 30} more results
              </div>
            )}
          </div>
        </div>
      </div>
    </ScenarioShell>
  );
}
