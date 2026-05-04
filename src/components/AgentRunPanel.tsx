import { EmptyState } from "./EmptyState";
import { FinalOutput } from "./FinalOutput";
import { RunHeader } from "./RunHeader";
import { TaskList } from "./TaskList";
import { ThoughtBubble } from "./ThoughtBubble";
import { SystemThoughtsSection } from "./SystemThoughtsSection";
import type { RunState } from "../types/events";

type AgentRunPanelProps = {
  runState: RunState;
};

export function AgentRunPanel({ runState }: AgentRunPanelProps) {
  const runActive = runState.status !== "idle";

  return (
    <main className="min-h-screen bg-gray-950 font-sans text-gray-100">
      <RunHeader query={runState.query} status={runState.status} elapsedMs={runState.elapsedMs} />
      <div className="mx-auto max-w-7xl space-y-4 px-4 py-4 lg:px-6">
        <ThoughtBubble
          thoughts={runState.coordinatorThoughts}
          label="💭 Coordinator thinking"
          hint="Collapsed by default. Expand if you want to see how the run was planned."
        />
        <SystemThoughtsSection thoughts={runState.systemThoughts} runActive={runActive} />
        {runState.status === "failed" && runState.errorMessage ? (
          <div className="rounded-md border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">{runState.errorMessage}</div>
        ) : null}
        {runState.status === "idle" ? <EmptyState /> : <TaskList tasks={runState.tasks} taskOrder={runState.taskOrder} />}
        {runState.status === "complete" && runState.finalOutput ? (
          <FinalOutput
            output={runState.finalOutput}
            durationMs={runState.reportedDurationMs ?? runState.elapsedMs}
          />
        ) : null}
      </div>
    </main>
  );
}
