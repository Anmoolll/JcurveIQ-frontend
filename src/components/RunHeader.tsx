type RunHeaderProps = {
  query: string | null;
  status: "idle" | "running" | "complete" | "failed";
  elapsedMs: number;
};

function formatElapsedDetailed(elapsedMs: number) {
  const minutes = Math.floor(elapsedMs / 60000);
  const seconds = Math.floor((elapsedMs % 60000) / 1000);
  const deciseconds = Math.floor((elapsedMs % 1000) / 100);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${deciseconds}`;
}

function formatElapsedSeconds(elapsedMs: number) {
  return `${(elapsedMs / 1000).toFixed(1)}s`;
}

export function RunHeader({ query, status, elapsedMs }: RunHeaderProps) {
  const statusLabel = status === "idle" ? "idle" : status;
  const statusClass =
    status === "running"
      ? "bg-amber-500/20 text-amber-300 border-amber-400/40"
      : status === "complete"
        ? "bg-green-500/20 text-green-300 border-green-400/40"
        : status === "failed"
          ? "bg-red-500/20 text-red-300 border-red-400/40"
          : "bg-slate-500/20 text-slate-300 border-slate-400/40";

  return (
    <header className="sticky top-0 z-10 border-b border-slate-800 bg-gray-950 px-4 py-3 lg:px-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <p className="line-clamp-2 max-w-4xl text-sm text-gray-100 lg:text-base">
          {query ?? "No run active. Select a fixture to begin."}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide ${statusClass}`}>
            {status === "running" ? <span className="h-2 w-2 animate-pulse rounded-full bg-amber-300" /> : null}
            {statusLabel}
          </span>
          {status === "running" ? (
            <div className="flex flex-col items-end gap-0.5 text-right sm:flex-row sm:items-baseline sm:gap-3">
              <span className="text-lg font-semibold tabular-nums text-emerald-300">{formatElapsedSeconds(elapsedMs)}</span>
              <span className="font-mono text-xs text-slate-400">elapsed · {formatElapsedDetailed(elapsedMs)}</span>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
