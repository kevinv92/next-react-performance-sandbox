"use client";

export interface WhyPanelProps {
  /** One-sentence summary shown at the top. */
  headline: string;
  /** Bullet-point root causes (bad) or applied fixes (good). */
  points: string[];
  /** Optional extra note shown at the bottom in smaller text. */
  note?: string;
}

interface Props extends WhyPanelProps {
  variant: "bad" | "good";
}

export function WhyPanel({ variant, headline, points, note }: Props) {
  const isBad = variant === "bad";

  return (
    <div
      className={`rounded-xl border p-5 flex flex-col gap-3 ${
        isBad
          ? "border-red-900/50 bg-red-950/10"
          : "border-green-900/50 bg-green-950/10"
      }`}
    >
      <p
        className={`text-xs font-mono uppercase tracking-wider ${
          isBad ? "text-red-500" : "text-green-500"
        }`}
      >
        {isBad ? "Why this is slow" : "What the fix does"}
      </p>

      <p className="text-sm text-gray-200 leading-relaxed">{headline}</p>

      <ul className="flex flex-col gap-2">
        {points.map((point, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-gray-400">
            <span
              className={`mt-0.5 shrink-0 font-bold ${
                isBad ? "text-red-500" : "text-green-500"
              }`}
            >
              {isBad ? "✗" : "✓"}
            </span>
            <span>{point}</span>
          </li>
        ))}
      </ul>

      {note && (
        <p className="text-xs text-gray-500 border-t border-gray-800 pt-3">
          {note}
        </p>
      )}
    </div>
  );
}
