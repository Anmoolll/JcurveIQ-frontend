import { ThoughtBubble } from "./ThoughtBubble";

type Props = {
  thoughts: string[];
  /** Whether a run is active (idle → hide placeholder) */
  runActive: boolean;
};

/** Surfaces task_id:null thoughts; placeholder explains the edge case when the fixture emits none */
export function SystemThoughtsSection({ thoughts, runActive }: Props) {
  if (thoughts.length > 0) {
    return (
      <ThoughtBubble
        thoughts={thoughts}
        label="💭 Global & system notes"
        hint="Orchestration messages not tied to a single task (from task_id null in the stream). Collapsed so you can focus on results."
      />
    );
  }

  if (!runActive) {
    return null;
  }

  return (
    <section className="rounded-md border border-dashed border-slate-700/80 bg-gray-900/40 p-3">
      <h2 className="text-sm font-medium text-slate-400">💭 Global & system notes</h2>
      <p className="mt-2 text-xs leading-relaxed text-slate-500">
        None in this run. When present, platform-level reasoning appears here (stream events where task_id is null), separate from coordinator and agent task lines.
      </p>
    </section>
  );
}
