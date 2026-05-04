export type RunStartedEvent = {
  type: "run_started";
  run_id: string;
  query: string;
  timestamp: number;
};

export type AgentThoughtEvent = {
  type: "agent_thought";
  task_id: string | null;
  thought: string;
  timestamp: number;
};

export type TaskSpawnedEvent = {
  type: "task_spawned";
  task_id: string;
  label: string;
  agent: string;
  spawned_by: string;
  parallel_group: string | null;
  depends_on: string[];
  timestamp: number;
};

export type ToolCallEvent = {
  type: "tool_call";
  task_id: string;
  tool: string;
  input_summary: string;
  timestamp: number;
};

export type ToolResultEvent = {
  type: "tool_result";
  task_id: string;
  tool: string;
  output_summary: string;
  timestamp: number;
};

export type PartialOutputEvent = {
  type: "partial_output";
  task_id: string;
  content: string;
  is_final: boolean;
  quality_score: number | null;
  timestamp: number;
};

export type TaskUpdateEvent = {
  type: "task_update";
  task_id: string;
  status: "running" | "complete" | "failed" | "cancelled";
  error: string | null;
  reason: string | null;
  message: string | null;
  timestamp: number;
};

export type RunCompleteEvent = {
  type: "run_complete";
  run_id: string;
  status: "complete";
  duration_ms: number;
  task_count: number;
  output: {
    summary: string;
    citations: Array<{ ref_id: string; title: string; source: string; page: number }>;
  };
  timestamp: number;
};

export type RunErrorEvent = {
  type: "run_error";
  run_id: string;
  message: string;
  timestamp: number;
};

export type AnyEvent =
  | RunStartedEvent
  | AgentThoughtEvent
  | TaskSpawnedEvent
  | ToolCallEvent
  | ToolResultEvent
  | PartialOutputEvent
  | TaskUpdateEvent
  | RunCompleteEvent
  | RunErrorEvent;

export type ToolCall = {
  tool: string;
  input_summary: string;
  output_summary: string | null;
  timestamp: number;
};

export type TaskState = {
  task_id: string;
  label: string;
  agent: string;
  spawned_by: string;
  parallel_group: string | null;
  depends_on: string[];
  status: "running" | "complete" | "failed" | "cancelled";
  failedOnce: boolean;
  recovered: boolean;
  permanentlyFailed: boolean;
  error: string | null;
  cancelReason: string | null;
  cancelMessage: string | null;
  toolCalls: ToolCall[];
  thoughts: string[];
  partialOutputs: Array<{
    content: string;
    is_final: boolean;
    quality_score: number | null;
    timestamp: number;
  }>;
  finalOutput: string | null;
  qualityScore: number | null;
  /** First failure error kept after retry so the timeline stays legible */
  firstFailureError: string | null;
};

export type RunState = {
  runId: string | null;
  query: string | null;
  status: "idle" | "running" | "complete" | "failed";
  startedAt: number | null;
  elapsedMs: number;
  /** From run_complete.duration_ms — narrative duration for analyst-facing summaries (e.g. 21.4s) */
  reportedDurationMs: number | null;
  tasks: Record<string, TaskState>;
  taskOrder: string[];
  coordinatorThoughts: string[];
  systemThoughts: string[];
  finalOutput: RunCompleteEvent["output"] | null;
  errorMessage: string | null;
};
