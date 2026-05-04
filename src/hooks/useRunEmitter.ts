import { useEffect, useMemo, useReducer } from "react";
import { createEmitter } from "../mock/emitter";
import type {
  AgentThoughtEvent,
  AnyEvent,
  PartialOutputEvent,
  RunCompleteEvent,
  RunState,
  TaskSpawnedEvent,
  TaskState,
  TaskUpdateEvent,
  ToolCallEvent,
  ToolResultEvent,
} from "../types/events";

type Action =
  | { type: "RESET" }
  | { type: "RUN_STARTED"; payload: Extract<AnyEvent, { type: "run_started" }>; wallStartedAtMs: number }
  | { type: "AGENT_THOUGHT"; payload: AgentThoughtEvent }
  | { type: "TASK_SPAWNED"; payload: TaskSpawnedEvent }
  | { type: "TOOL_CALL"; payload: ToolCallEvent }
  | { type: "TOOL_RESULT"; payload: ToolResultEvent }
  | { type: "PARTIAL_OUTPUT"; payload: PartialOutputEvent }
  | { type: "TASK_UPDATE"; payload: TaskUpdateEvent }
  | { type: "RUN_COMPLETE"; payload: RunCompleteEvent; freezeAtMs: number }
  | { type: "RUN_ERROR"; payload: Extract<AnyEvent, { type: "run_error" }>; freezeAtMs: number }
  | { type: "TICK"; payload: { now: number } };

const initialState: RunState = {
  runId: null,
  query: null,
  status: "idle",
  startedAt: null,
  elapsedMs: 0,
  reportedDurationMs: null,
  tasks: {},
  taskOrder: [],
  coordinatorThoughts: [],
  systemThoughts: [],
  finalOutput: null,
  errorMessage: null,
};

function createTaskState(event: TaskSpawnedEvent): TaskState {
  return {
    task_id: event.task_id,
    label: event.label,
    agent: event.agent,
    spawned_by: event.spawned_by,
    parallel_group: event.parallel_group,
    depends_on: event.depends_on,
    status: "running",
    failedOnce: false,
    recovered: false,
    permanentlyFailed: false,
    error: null,
    cancelReason: null,
    cancelMessage: null,
    toolCalls: [],
    thoughts: [],
    partialOutputs: [],
    finalOutput: null,
    qualityScore: null,
    firstFailureError: null,
  };
}

function reducer(state: RunState, action: Action): RunState {
  switch (action.type) {
    case "RESET":
      return initialState;
    case "RUN_STARTED":
      return {
        ...initialState,
        runId: action.payload.run_id,
        query: action.payload.query,
        status: "running",
        // Wall-clock start so TICK (Date.now − startedAt) begins at ~0 — never use fixture epoch timestamps here
        startedAt: action.wallStartedAtMs,
        elapsedMs: 0,
        reportedDurationMs: null,
      };
    case "AGENT_THOUGHT": {
      const { task_id, thought } = action.payload;
      if (task_id === null) {
        return { ...state, systemThoughts: [...state.systemThoughts, thought] };
      }
      if (task_id === "coordinator") {
        return { ...state, coordinatorThoughts: [...state.coordinatorThoughts, thought] };
      }
      const task = state.tasks[task_id];
      if (!task) {
        return state;
      }
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [task_id]: { ...task, thoughts: [...task.thoughts, thought] },
        },
      };
    }
    case "TASK_SPAWNED": {
      const { task_id } = action.payload;
      if (state.tasks[task_id]) {
        return state;
      }
      return {
        ...state,
        tasks: { ...state.tasks, [task_id]: createTaskState(action.payload) },
        taskOrder: [...state.taskOrder, task_id],
      };
    }
    case "TOOL_CALL": {
      const task = state.tasks[action.payload.task_id];
      if (!task) {
        return state;
      }
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [task.task_id]: {
            ...task,
            toolCalls: [
              ...task.toolCalls,
              {
                tool: action.payload.tool,
                input_summary: action.payload.input_summary,
                output_summary: null,
                timestamp: action.payload.timestamp,
              },
            ],
          },
        },
      };
    }
    case "TOOL_RESULT": {
      const task = state.tasks[action.payload.task_id];
      if (!task) {
        return state;
      }

      const toolCalls = [...task.toolCalls];
      const index = [...toolCalls]
        .reverse()
        .findIndex((toolCall) => toolCall.tool === action.payload.tool && toolCall.output_summary === null);

      if (index === -1) {
        return state;
      }

      const actualIndex = toolCalls.length - 1 - index;
      toolCalls[actualIndex] = {
        ...toolCalls[actualIndex],
        output_summary: action.payload.output_summary,
      };

      return {
        ...state,
        tasks: { ...state.tasks, [task.task_id]: { ...task, toolCalls } },
      };
    }
    case "PARTIAL_OUTPUT": {
      const task = state.tasks[action.payload.task_id];
      if (!task) {
        return state;
      }

      const updatedTask: TaskState = {
        ...task,
        partialOutputs: [
          ...task.partialOutputs,
          {
            content: action.payload.content,
            is_final: action.payload.is_final,
            quality_score: action.payload.quality_score,
            timestamp: action.payload.timestamp,
          },
        ],
      };

      if (action.payload.is_final) {
        updatedTask.finalOutput = action.payload.content;
        updatedTask.qualityScore = action.payload.quality_score;
      }

      return {
        ...state,
        tasks: { ...state.tasks, [task.task_id]: updatedTask },
      };
    }
    case "TASK_UPDATE": {
      const task = state.tasks[action.payload.task_id];
      if (!task) {
        return state;
      }

      const failedOnce = task.failedOnce || action.payload.status === "failed";
      const recovered = task.recovered || (failedOnce && task.status === "failed" && action.payload.status === "running");
      const permanentlyFailed = action.payload.status === "failed";

      const firstFailureError =
        action.payload.status === "failed" && action.payload.error
          ? task.firstFailureError ?? action.payload.error
          : task.firstFailureError;

      return {
        ...state,
        tasks: {
          ...state.tasks,
          [task.task_id]: {
            ...task,
            status: action.payload.status,
            failedOnce,
            recovered,
            permanentlyFailed,
            error: action.payload.error,
            cancelReason: action.payload.reason,
            cancelMessage: action.payload.message,
            firstFailureError,
          },
        },
      };
    }
    case "RUN_COMPLETE":
      return {
        ...state,
        status: "complete",
        finalOutput: action.payload.output,
        elapsedMs:
          state.startedAt !== null ? Math.max(0, action.freezeAtMs - state.startedAt) : state.elapsedMs,
        reportedDurationMs: action.payload.duration_ms,
      };
    case "RUN_ERROR":
      return {
        ...state,
        status: "failed",
        errorMessage: action.payload.message,
        elapsedMs:
          state.startedAt !== null ? Math.max(0, action.freezeAtMs - state.startedAt) : state.elapsedMs,
      };
    case "TICK":
      if (state.status !== "running" || !state.startedAt) {
        return state;
      }
      return { ...state, elapsedMs: action.payload.now - state.startedAt };
    default:
      return state;
  }
}

function mapEventToAction(event: AnyEvent): Action {
  switch (event.type) {
    case "run_started":
      return { type: "RUN_STARTED", payload: event, wallStartedAtMs: Date.now() };
    case "agent_thought":
      return { type: "AGENT_THOUGHT", payload: event };
    case "task_spawned":
      return { type: "TASK_SPAWNED", payload: event };
    case "tool_call":
      return { type: "TOOL_CALL", payload: event };
    case "tool_result":
      return { type: "TOOL_RESULT", payload: event };
    case "partial_output":
      return { type: "PARTIAL_OUTPUT", payload: event };
    case "task_update":
      return { type: "TASK_UPDATE", payload: event };
    case "run_complete":
      return { type: "RUN_COMPLETE", payload: event, freezeAtMs: Date.now() };
    case "run_error":
      return { type: "RUN_ERROR", payload: event, freezeAtMs: Date.now() };
  }
}

export function useRunEmitter(fixture: AnyEvent[]): RunState {
  const [state, dispatch] = useReducer(reducer, initialState);
  const emitter = useMemo(() => createEmitter(fixture), [fixture]);

  useEffect(() => {
    dispatch({ type: "RESET" });
    const unsubscribe = emitter.on("event", (event) => {
      dispatch(mapEventToAction(event));
    });
    emitter.start();

    return () => {
      unsubscribe();
      emitter.stop();
    };
  }, [emitter]);

  useEffect(() => {
    if (state.status !== "running" || !state.startedAt) {
      return;
    }
    const intervalId = window.setInterval(() => {
      dispatch({ type: "TICK", payload: { now: Date.now() } });
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [state.status, state.startedAt]);

  return state;
}
