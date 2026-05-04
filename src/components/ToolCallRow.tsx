import type { ToolCall } from "../types/events";

type ToolCallRowProps = {
  toolCall: ToolCall;
};

function formatEventTime(timestamp: number) {
  const date = new Date(timestamp);
  return `${String(date.getMinutes()).padStart(2, "0")}:${String(date.getSeconds()).padStart(2, "0")}.${String(Math.floor(date.getMilliseconds() / 100)).padStart(1, "0")}`;
}

export function ToolCallRow({ toolCall }: ToolCallRowProps) {
  return (
    <div className="rounded-md border border-slate-800 bg-gray-950/60 p-2 text-xs">
      <div className="flex flex-wrap items-center gap-2 text-slate-300">
        <span className="font-mono text-blue-300">→ {toolCall.tool}</span>
        <span>{toolCall.input_summary}</span>
        <span className="font-mono text-slate-500">{formatEventTime(toolCall.timestamp)}</span>
      </div>
      {toolCall.output_summary !== null ? (
        <div className="mt-1 flex flex-wrap items-center gap-2 text-slate-300">
          <span className="font-mono text-green-300">← {toolCall.tool}</span>
          <span>{toolCall.output_summary}</span>
          <span className="font-mono text-slate-500">{formatEventTime(toolCall.timestamp)}</span>
        </div>
      ) : (
        <div className="mt-1 flex items-center gap-2 text-slate-500">
          <span className="h-2 w-2 animate-pulse rounded-full bg-slate-500" />
          Waiting for tool result...
        </div>
      )}
    </div>
  );
}
