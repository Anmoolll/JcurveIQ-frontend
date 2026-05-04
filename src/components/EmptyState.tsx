export function EmptyState() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center rounded-md border border-dashed border-slate-700 bg-gray-900/60 p-8 text-center">
      <div>
        <p className="text-sm text-slate-500">◆</p>
        <p className="mt-2 text-gray-100">No run active. Select a fixture above to start.</p>
        <p className="mt-2 text-sm text-slate-400">
          Tip: click <span className="font-medium text-green-200/90">Run: Success</span> to watch a full multi-agent analysis (Apple R&D vs peers).
        </p>
        <p className="mt-1 text-sm text-slate-500">Use Run: Error to see an unrecoverable coordinator failure.</p>
      </div>
    </div>
  );
}
