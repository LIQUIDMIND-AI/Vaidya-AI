"use client";

// DX-01: Sample tracker · DX-02: Critical value loop (lab and phlebotomy, persona 16).

import { SourceChips } from "@/components/ai/citations";
import { CriticalPanel, DrawList, RecollectionLog, SampleTracker, useDrawState } from "@/components/diagnostics/lab";
import { useLoop } from "@/components/diagnostics/ack-loop";
import { TaskInbox, WorkspaceHeader } from "@/components/game/home";
import { Skeleton } from "@/components/ui/skeleton";
import { dxApi } from "@/lib/adapters/diagnostics";
import { useQuery } from "@/lib/adapters/hooks";
import { cite } from "@/lib/adapters/knowledge";

export default function LabPage() {
  const tubes = useQuery("dx:tubes", () => dxApi.tubes());
  const draws = useQuery("dx:draws", () => dxApi.draws());
  const samples = useQuery("dx:samples", () => dxApi.samples());
  const criticals = useQuery("dx:criticals", () => dxApi.criticals());
  const recollections = useQuery("dx:recollections", () => dxApi.recollections());
  const reasons = useQuery("dx:reasons", () => dxApi.recollectReasons());
  const [done] = useDrawState();
  const [loop] = useLoop("crit-k-P003");

  if (!tubes || !draws || !samples || !criticals || !recollections || !reasons) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  const openCrit = loop.ackAt ? 0 : 1;
  const toDraw = draws.filter((d) => !done[d.id]).length;

  return (
    <div>
      <WorkspaceHeader
        waiting={openCrit + toDraw}
        waitingLabel="Needs you now"
        waitingHint={`${openCrit} critical value · ${toDraw} draws`}
        subtitle="The right tube first time, every sample tracked from bed to result, and critical values that reach a doctor without five phone calls."
      />
      <div className="grid gap-4 xl:grid-cols-2">
        <CriticalPanel cases={criticals} />
        <DrawList draws={draws} tubes={tubes} />
      </div>
      <div className="mt-4">
        <SampleTracker samples={samples} tubes={tubes} reasons={reasons} />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <RecollectionLog seed={recollections} />
        <TaskInbox />
      </div>
      <div className="mt-5">
        <SourceChips citations={[cite("nabh-hic", "HIC 9")]} label="Collection and labelling follow" />
      </div>
    </div>
  );
}
