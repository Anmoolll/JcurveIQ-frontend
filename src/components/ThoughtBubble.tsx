import { useState } from "react";

type ThoughtBubbleProps = {
  thoughts: string[];
  label: string;
  /** Explains scope when collapsed; analysts see this without expanding */
  hint?: string;
  defaultOpen?: boolean;
};

export function ThoughtBubble({ thoughts, label, hint, defaultOpen = false }: ThoughtBubbleProps) {
  const [open, setOpen] = useState(defaultOpen);

  if (thoughts.length === 0) {
    return null;
  }

  const thoughtWord = thoughts.length === 1 ? "thought" : "thoughts";

  return (
    <section className="rounded-md border border-slate-800 bg-gray-900/60 p-3">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full flex-col gap-1 text-left text-sm text-slate-300 sm:flex-row sm:items-start sm:justify-between"
      >
        <span className="flex-1">{label}</span>
        <span className="shrink-0 text-xs font-medium text-slate-400">{open ? "Hide" : `💭 ${thoughts.length} ${thoughtWord}`}</span>
      </button>
      {!open && hint ? <p className="mt-1 text-xs leading-relaxed text-slate-500">{hint}</p> : null}
      {open ? (
        <ul className="mt-3 space-y-2 border-l border-dashed border-slate-700 pl-3 text-sm text-slate-300">
          {thoughts.map((thought, index) => (
            <li key={`${thought}-${index}`}>{thought}</li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
