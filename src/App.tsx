import { useMemo, useState } from "react";
import { AgentRunPanel } from "./components/AgentRunPanel";
import { useRunEmitter } from "./hooks/useRunEmitter";
import runSuccessFixture from "./mock/fixtures/run_success.json";
import runErrorFixture from "./mock/fixtures/run_error.json";
import type { AnyEvent } from "./types/events";

type FixtureKey = "success" | "error";

const fixtureMap: Record<FixtureKey, AnyEvent[]> = {
  success: runSuccessFixture as AnyEvent[],
  error: runErrorFixture as AnyEvent[],
};

function PanelInstance({ fixture }: { fixture: AnyEvent[] }) {
  const runState = useRunEmitter(fixture);
  return <AgentRunPanel runState={runState} />;
}

export default function App() {
  const [selectedFixture, setSelectedFixture] = useState<FixtureKey | null>(null);
  const [runNonce, setRunNonce] = useState(0);

  const fixture = useMemo(() => (selectedFixture ? fixtureMap[selectedFixture] : []), [selectedFixture]);

  const triggerRun = (fixtureKey: FixtureKey) => {
    setSelectedFixture(fixtureKey);
    setRunNonce((value) => value + 1);
  };

  return (
    <div className="bg-gray-950">
      <div className="sticky top-0 z-20 border-b border-slate-800 bg-gray-950 px-4 py-3 lg:px-6">
        <div className="mx-auto flex max-w-7xl items-center gap-2">
          <button
            type="button"
            onClick={() => triggerRun("success")}
            className="rounded border border-green-400/40 bg-green-500/20 px-3 py-1.5 text-sm text-green-200"
          >
            Run: Success
          </button>
          <button
            type="button"
            onClick={() => triggerRun("error")}
            className="rounded border border-red-400/40 bg-red-500/20 px-3 py-1.5 text-sm text-red-200"
          >
            Run: Error
          </button>
        </div>
      </div>
      <PanelInstance key={`${selectedFixture ?? "idle"}-${runNonce}`} fixture={fixture} />
    </div>
  );
}
