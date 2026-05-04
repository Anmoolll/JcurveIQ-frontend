type OutputEntry = {
  content: string;
  is_final: boolean;
  quality_score: number | null;
  timestamp: number;
};

type PartialOutputProps = {
  outputs: OutputEntry[];
  finalOutput: string | null;
  qualityScore: number | null;
};

export function PartialOutput({ outputs, finalOutput, qualityScore }: PartialOutputProps) {
  if (outputs.length === 0) {
    return null;
  }

  const latest = outputs[outputs.length - 1];
  const latestContent = finalOutput ?? latest?.content;
  const isStreamingPhase = finalOutput === null && Boolean(latest) && !latest.is_final;

  if (!latestContent) {
    return null;
  }

  const qualityClass =
    qualityScore === null ? "bg-slate-700" : qualityScore >= 0.8 ? "bg-green-400" : qualityScore >= 0.5 ? "bg-amber-400" : "bg-red-500";

  const streamingFrame = isStreamingPhase
    ? "border-blue-500/40 ring-1 ring-blue-400/30 animate-pulse"
    : "border-slate-800";

  return (
    <div className={`rounded-md border bg-gray-950/60 p-3 ${streamingFrame}`}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium tracking-wide text-slate-400">Output</span>
          {isStreamingPhase ? (
            <span className="text-blue-300/95">streaming…</span>
          ) : (
            <span className="text-slate-500">final</span>
          )}
        </div>
      </div>
      <p className="text-sm leading-relaxed text-gray-200">{latestContent}</p>
      {qualityScore !== null ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400">Quality</span>
          <div className="h-1.5 w-24 rounded bg-slate-800">
            <div className={`h-1.5 rounded ${qualityClass}`} style={{ width: `${Math.round(qualityScore * 100)}%` }} />
          </div>
          <span className="font-mono text-xs text-slate-400">{Math.round(qualityScore * 100)}%</span>
        </div>
      ) : null}
    </div>
  );
}
