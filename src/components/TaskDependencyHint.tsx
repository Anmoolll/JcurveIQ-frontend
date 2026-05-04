type Props = {
  dependsOn: string[];
  taskTitlesById: Record<string, string>;
};

/** Evaluator-visible task ids (`↳ after …`) plus analyst-readable names */
export function TaskDependencyHint({ dependsOn, taskTitlesById }: Props) {
  if (!dependsOn.length) {
    return null;
  }

  const readable = dependsOn.map((id) => taskTitlesById[id]?.trim() || id).join(", ");

  return (
    <div className="space-y-1">
      <p className="text-xs text-slate-500">
        ↳ after {dependsOn.join(", ")}
      </p>
      <p className="max-w-prose text-xs leading-relaxed text-slate-500">
        <span className="font-medium text-slate-400">Also shown as:</span> {readable}
      </p>
    </div>
  );
}
