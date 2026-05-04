import { useEffect, useRef } from "react";
import type { RunCompleteEvent } from "../types/events";

type FinalOutputProps = {
  output: RunCompleteEvent["output"];
  durationMs: number;
};

export function FinalOutput({ output, durationMs }: FinalOutputProps) {
  const cardRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <section
      ref={cardRef}
      className="mt-6 rounded-md border border-green-500/40 border-l-8 border-l-green-400 bg-gray-900 p-1 shadow-sm ring-2 ring-green-400/25"
    >
      <div className="rounded-sm bg-gray-900/95 p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-green-300/90">Final answer</p>
        <div className="mt-1 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-green-200">Research summary</h2>
          <span className="shrink-0 font-mono text-sm text-slate-400">{(durationMs / 1000).toFixed(1)}s</span>
        </div>
        <p className="mt-4 text-base leading-relaxed text-gray-100">{output.summary}</p>
      </div>
      <div className="border-t border-slate-800 px-5 py-4">
        <h3 className="mb-2 text-sm font-medium text-slate-300">Citations</h3>
        <ul className="space-y-1 text-xs text-slate-400">
          {output.citations.map((citation) => (
            <li key={citation.ref_id}>
              [{citation.ref_id}] {citation.title} — {citation.source}, p.{citation.page}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
