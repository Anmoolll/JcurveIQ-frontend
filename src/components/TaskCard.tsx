import { PartialOutput } from "./PartialOutput";
import { RetryTimeline } from "./RetryTimeline";
import { TaskDependencyHint } from "./TaskDependencyHint";
import { ThoughtBubble } from "./ThoughtBubble";
import { ToolCallRow } from "./ToolCallRow";
import type { TaskState } from "../types/events";

type TaskCardProps = {
  task: TaskState;
  taskTitlesById: Record<string, string>;
};

function StatusIcon({ task }: { task: TaskState }) {
  if (task.status === "running") {
    return <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-blue-400 border-t-transparent" />;
  }
  if (task.status === "complete") {
    return <span className="text-green-400">✓</span>;
  }
  if (task.status === "cancelled") {
    return <span className="text-slate-400">◎</span>;
  }
  return <span className="text-red-500">✕</span>;
}

export function TaskCard({ task, taskTitlesById }: TaskCardProps) {
  const hasBody =
    task.thoughts.length > 0 ||
    task.toolCalls.length > 0 ||
    task.partialOutputs.length > 0 ||
    Boolean(task.error) ||
    Boolean(task.cancelMessage) ||
    task.failedOnce;

  const sufficientDataStop = task.status === "cancelled" && task.cancelReason === "sufficient_data";

  const borderClass =
    task.status === "running"
      ? "border-l-blue-400"
      : task.status === "complete"
        ? "border-l-green-400"
        : sufficientDataStop
          ? "border-l-slate-500"
          : "border-l-red-500";

  const statusChipClass =
    task.status === "running"
      ? "bg-blue-500/15 text-blue-200 ring-1 ring-blue-400/35"
      : task.status === "complete"
        ? "bg-green-500/15 text-green-200 ring-1 ring-green-400/35"
        : sufficientDataStop
          ? "bg-slate-500/15 text-slate-200 ring-1 ring-slate-500/40"
          : task.status === "failed"
            ? "bg-red-500/15 text-red-200 ring-1 ring-red-400/35"
            : "bg-slate-600/20 text-slate-300 ring-1 ring-slate-500/30";

  const statusChipLabel = sufficientDataStop ? "Sufficient data" : task.status;

  return (
    <article className={`rounded-md border border-slate-800 border-l-4 bg-gray-900 p-4 ${borderClass}`}>
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <StatusIcon task={task} />
          <h3 className="font-medium text-gray-100">{task.label}</h3>
          <span className="rounded bg-gray-950 px-2 py-0.5 font-mono text-xs text-slate-400">[{task.agent}]</span>
          {task.recovered && task.status !== "running" ? (
            <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-300 ring-1 ring-amber-500/30">
              ⚠ Retried once
            </span>
          ) : null}
          <span
            className={`ml-auto rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize tracking-wide ${statusChipClass}`}
          >
            {statusChipLabel}
          </span>
        </div>
        <TaskDependencyHint dependsOn={task.depends_on} taskTitlesById={taskTitlesById} />
        {sufficientDataStop ? (
          <div className="rounded-md border border-slate-700/70 bg-slate-900/50 px-3 py-2">
            <p className="text-sm font-medium text-slate-200">Stopped early — sufficient data gathered</p>
            {task.cancelMessage ? <p className="mt-1 text-xs leading-relaxed text-slate-400">{task.cancelMessage}</p> : null}
          </div>
        ) : null}
      </header>

      {hasBody ? (
        <div className="mt-3 space-y-3">
          <RetryTimeline task={task} />
          <ThoughtBubble thoughts={task.thoughts} label="💭 Agent thinking" hint="Optional detail; expand only if you need to audit reasoning." />
          {task.toolCalls.length > 0 ? (
            <div className="space-y-2">
              {task.toolCalls.map((toolCall, index) => (
                <ToolCallRow key={`${toolCall.tool}-${toolCall.timestamp}-${index}`} toolCall={toolCall} />
              ))}
            </div>
          ) : null}
          <PartialOutput outputs={task.partialOutputs} finalOutput={task.finalOutput} qualityScore={task.qualityScore} />
          {task.status === "cancelled" && !sufficientDataStop && task.cancelMessage ? (
            <p className="text-xs text-slate-400">{task.cancelMessage}</p>
          ) : null}
          {task.status === "failed" && task.error ? <p className="text-sm text-red-400">{task.error}</p> : null}
        </div>
      ) : null}
    </article>
  );
}
