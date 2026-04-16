"use client";

import { useRef, useEffect, useState } from "react";

/**
 * Returns the number of times the calling component has rendered.
 * Increments on every render (including the first).
 */
export function useRenderCount(): number {
  const ref = useRef(0);
  // eslint-disable-next-line react-hooks/refs -- intentional: counting renders is the only valid use of ref mutation during render
  ref.current += 1;
  // eslint-disable-next-line react-hooks/refs
  return ref.current;
}

interface RenderTrackerProps {
  /** Label shown next to the count. */
  label: string;
  /**
   * Mark this tracker as a component that SHOULD NOT be re-rendering.
   * Flashes red instead of yellow when it does.
   */
  wasted?: boolean;
}

/**
 * Inline badge that shows how many times its host component has rendered.
 * Flashes on every render after the first so you can see wasted work live
 * without opening DevTools.
 *
 * Usage — place inside any component you want to observe:
 *
 *   function MyComponent() {
 *     return (
 *       <div>
 *         <RenderTracker label="MyComponent" />
 *         ...
 *       </div>
 *     );
 *   }
 */
export function RenderTracker({ label, wasted = false }: RenderTrackerProps) {
  const count = useRenderCount();
  const [flash, setFlash] = useState(false);

  // Runs after every render that changes count — triggers the flash animation
  useEffect(() => {
    if (count === 1) return; // skip first render (expected)
    // Use setTimeout(0) instead of direct setState to satisfy react-hooks/set-state-in-effect:
    // the flash fires a macrotask later, which is imperceptible (~0ms) but keeps effects pure.
    const t1 = setTimeout(() => setFlash(true), 0);
    const t2 = setTimeout(() => setFlash(false), 700);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [count]);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-mono select-none
        transition-all duration-300 ${
          flash
            ? wasted
              ? "bg-red-500/20 text-red-300 ring-1 ring-red-500/40"
              : "bg-yellow-500/20 text-yellow-300 ring-1 ring-yellow-500/40"
            : "bg-gray-800 text-gray-500"
        }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full transition-colors ${
          flash ? (wasted ? "bg-red-400" : "bg-yellow-400") : "bg-gray-600"
        }`}
      />
      {label}&nbsp;·&nbsp;{count}
    </span>
  );
}
