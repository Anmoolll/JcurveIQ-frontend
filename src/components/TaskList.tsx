import { TaskCard } from "./TaskCard";
import type { TaskState } from "../types/events";

type TaskListProps = {
  tasks: Record<string, TaskState>;
  taskOrder: string[];
};

function taskTitleLookup(taskMap: Record<string, TaskState>): Record<string, string> {
  const map: Record<string, string> = {};
  Object.values(taskMap).forEach((t) => {
    map[t.task_id] = t.label;
  });
  return map;
}

export function TaskList({ tasks, taskOrder }: TaskListProps) {
  const titlesByTaskId = taskTitleLookup(tasks);

  const rows: Array<{ type: "single"; task: TaskState } | { type: "parallel"; groupId: string; tasks: TaskState[] }> = [];
  let index = 0;

  while (index < taskOrder.length) {
    const task = tasks[taskOrder[index]];
    if (!task) {
      index += 1;
      continue;
    }

    if (!task.parallel_group) {
      rows.push({ type: "single", task });
      index += 1;
      continue;
    }

    const groupedTasks: TaskState[] = [task];
    const groupId = task.parallel_group;
    let cursor = index + 1;
    while (cursor < taskOrder.length) {
      const nextTask = tasks[taskOrder[cursor]];
      if (!nextTask || nextTask.parallel_group !== groupId) {
        break;
      }
      groupedTasks.push(nextTask);
      cursor += 1;
    }

    rows.push({ type: "parallel", groupId, tasks: groupedTasks });
    index = cursor;
  }

  return (
    <section className="space-y-4">
      {rows.map((row, rowIndex) =>
        row.type === "single" ? (
          <TaskCard key={`${row.task.task_id}-${rowIndex}`} task={row.task} taskTitlesById={titlesByTaskId} />
        ) : (
          <div key={`${row.groupId}-${rowIndex}`} className="rounded-md border-l-2 border-blue-500/50 bg-blue-900/30 p-3">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <p className="inline-flex rounded-full bg-blue-500/15 px-2.5 py-1 text-xs font-medium leading-snug text-blue-100">
                ⇉ Parallel group · {row.tasks.length} tasks
              </p>
              {row.groupId === "peer_fetch" ? (
                <span className="text-[11px] text-slate-400">Fetching multiple peer filings at once.</span>
              ) : null}
            </div>
            <div className="grid gap-3 lg:grid-cols-3">
              {row.tasks.map((parallelTask) => (
                <TaskCard key={parallelTask.task_id} task={parallelTask} taskTitlesById={titlesByTaskId} />
              ))}
            </div>
          </div>
        ),
      )}
    </section>
  );
}
