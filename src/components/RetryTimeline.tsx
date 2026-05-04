import type { TaskState } from "../types/events";

/** Legible failure → retry → outcome sequence for reviewers */
export function RetryTimeline({ task }: { task: TaskState }) {
  if (!(task.failedOnce && task.firstFailureError)) {
    return null;
  }

  const steps: Array<{ title: string; body?: string | null }> = [
    {
      title: "Attempt 1 · failed",
      body: task.firstFailureError,
    },
  ];

  if (task.recovered && task.failedOnce) {
    if (task.status === "running") {
      steps.push({
        title: "Attempt 2 · in progress",
        body: "Retrying after the first failure.",
      });
    } else {
      steps.push({
        title: "Retry ran after failure",
        body: "A follow-up attempt or recovery step ran after Attempt 1 failed.",
      });
    }
  }

  let outcomeTitle = "";
  let outcomeDetail: string | null = null;
  switch (task.status) {
    case "complete":
      outcomeTitle = "Outcome · completed";
      outcomeDetail = "This task reached a finished result.";
      break;
    case "cancelled":
      if (task.cancelReason === "sufficient_data") {
        outcomeTitle = "Outcome · stopped early — sufficient data gathered";
        outcomeDetail = task.cancelMessage ?? "The coordinator proceeded without waiting for further work.";
      } else {
        outcomeTitle = "Outcome · cancelled";
        outcomeDetail = task.cancelMessage;
      }
      break;
    case "failed":
      outcomeTitle = "Outcome · failed";
      outcomeDetail = task.error ?? "No further retry completed successfully.";
      break;
    default:
      break;
  }

  if (outcomeTitle && task.status !== "running") {
    steps.push({ title: outcomeTitle, body: outcomeDetail });
  }

  return (
    <div className="rounded-md border border-amber-500/25 bg-amber-500/5 p-3 text-xs">
      <p className="font-medium text-amber-200/95">Attempt timeline</p>
      <ul className="mt-2 space-y-2 border-l border-amber-500/30 pl-3 text-slate-300">
        {steps.map((step, idx) => (
          <li key={`${step.title}-${idx}`}>
            <span className="text-slate-200">{step.title}</span>
            {step.body ? <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{step.body}</p> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
