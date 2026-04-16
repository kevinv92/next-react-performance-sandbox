"use client";

import { useState, useMemo } from "react";
import { ScenarioShell } from "@/components/ScenarioShell";

// 5 000 items to filter — enough to produce a measurable delay per keystroke
const ALL_ITEMS = Array.from({ length: 5_000 }, (_, i) => ({
  id: i,
  name: `Contact ${i.toString().padStart(4, "0")} — ${["Alice", "Bob", "Carol", "Dave", "Eve", "Frank"][i % 6]} ${["Smith", "Jones", "Garcia", "Lee", "Patel", "Nguyen"][i % 6]}`,
  email: `user${i}@example.com`,
}));

// Deliberately slow filter — O(n) string ops on every character typed
function filterContacts(query: string) {
  if (!query) return ALL_ITEMS.slice(0, 50);
  return ALL_ITEMS.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.email.toLowerCase().includes(query.toLowerCase())
  );
}

export default function InpBadPage() {
  const [query, setQuery] = useState("");
  // useMemo here but with NO dependency optimization — the filter still runs
  // synchronously on every render, which happens synchronously in the keystroke event.
  const results = useMemo(() => filterContacts(query), [query]);
  const [lastInteractionMs, setLastInteractionMs] = useState<number | null>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const start = performance.now();
    const value = e.target.value;

    // Both state updates happen in the same render.
    // React 18 batches them, but the render is BLOCKED until the
    // expensive filter (in useMemo) finishes — keystrokes feel laggy.
    setQuery(value);

    // Measure the time from this event to our setState call
    // (doesn't include the subsequent render time, but illustrates the sync cost)
    setLastInteractionMs(Math.round(performance.now() - start));
  }

  return (
    <ScenarioShell
      title="INP — Synchronous Filter Blocks Keystrokes"
      variant="bad"
      slug="inp"
      why={{
        headline: "Every keystroke triggers a synchronous filter over 5 000 items. The input character doesn't appear until the filter completes — that delay is your INP.",
        points: [
          { text: "setQuery and the expensive useMemo filter both run synchronously in the same render triggered by the keystroke." },
          { text: "React cannot show the typed character until the entire render (including the filter) finishes." },
          { text: "On a 4× CPU-throttled device, each keystroke can block for 200–500ms — well into 'Poor' INP territory." },
          { text: "The more characters the user types, the worse it gets as results narrow and the filter still scans all 5 000 items." },
          { text: "This is the most common real-world INP pattern: search/filter lists without deferring the expensive part." },
        ],
      }}
      tool={{
        name: "Chrome Performance Tab + INP measurement",
        steps: [
          "Open DevTools → Performance tab. Set CPU throttle to 4× slowdown.",
          "Click ● Record. Type a few characters into the search box below.",
          "Stop recording. Look at the 'Interactions' row — each keypress shows a horizontal bar.",
          "Click an interaction bar. The detail shows: event processing time + rendering time + paint.",
          "Hover over the 'Main' thread blocks during the interaction — the orange 'Recalculate Style' and yellow 'JS' blocks are the filter computation.",
          "Also check the Live Vitals panel above — INP increases with each slow interaction.",
        ],
        lookFor: {
          bad: "Interaction bars > 200ms in the Interactions row. Characters appear in the input with noticeable lag. INP in the Live Vitals panel grows into 'Needs work' or 'Poor' range.",
          good: "Interaction bars < 50ms. Characters appear instantly. The filtered list updates slightly after but input stays responsive.",
        },
      }}
      resources={[
        { label: "INP — Interaction to Next Paint", href: "https://web.dev/articles/inp" },
        { label: "Optimize INP", href: "https://web.dev/articles/optimize-inp" },
        { label: "useDeferredValue (React docs)", href: "https://react.dev/reference/react/useDeferredValue" },
        { label: "useTransition (React docs)", href: "https://react.dev/reference/react/useTransition" },
        { label: "Diagnosing slow interactions (web.dev)", href: "https://web.dev/articles/diagnose-slow-interactions-in-the-lab" },
      ]}
    >
      <div className="flex flex-col gap-5">

        {/* Metrics */}
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl border border-red-900/50 bg-red-950/20 p-4">
            <p className="text-2xl font-mono font-bold text-red-400">
              {lastInteractionMs !== null ? `${lastInteractionMs}ms` : "—"}
            </p>
            <p className="text-xs text-gray-500 mt-1">last event handler cost</p>
          </div>
          <div className="rounded-xl border border-orange-900/50 bg-orange-950/20 p-4">
            <p className="text-2xl font-mono font-bold text-orange-400">{results.length}</p>
            <p className="text-xs text-gray-500 mt-1">items in results</p>
          </div>
          <div className="rounded-xl border border-gray-800 bg-gray-900/40 p-4">
            <p className="text-2xl font-mono font-bold text-gray-400">{ALL_ITEMS.length.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">total items scanned</p>
          </div>
        </div>

        {/* Search input */}
        <div>
          <label className="text-xs font-mono text-gray-500 uppercase tracking-wider block mb-2">
            Contact search (try typing quickly)
          </label>
          <input
            value={query}
            onChange={handleChange}
            placeholder="Type to search contacts…"
            className="w-full px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-600 focus:outline-none focus:border-red-600 transition-colors font-mono"
          />
          <p className="text-xs text-gray-600 mt-1">
            On a throttled CPU, notice the character appearing after a short freeze.
          </p>
        </div>

        {/* Code explanation */}
        <div className="rounded-lg bg-gray-900/60 border border-gray-800 px-4 py-3">
          <p className="text-xs font-mono text-gray-500 mb-2">Why this blocks the keystroke:</p>
          <pre className="text-xs text-red-300 overflow-x-auto">{`function handleChange(e) {
  setQuery(e.target.value);  // triggers render
}

// Runs synchronously in the same render as setQuery
// React cannot paint the new character until this returns
const results = useMemo(() => filterContacts(query), [query]);
//              ↑ scans 5 000 items every keystroke`}</pre>
        </div>

        {/* Results */}
        <div className="rounded-xl border border-gray-800 bg-gray-900/30 overflow-hidden">
          <div className="px-4 py-2 border-b border-gray-800 flex items-center justify-between">
            <p className="text-xs font-mono text-gray-500">Results</p>
            <p className="text-xs text-gray-600">{results.length} of {ALL_ITEMS.length.toLocaleString()}</p>
          </div>
          <div className="max-h-56 overflow-y-auto divide-y divide-gray-800">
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
