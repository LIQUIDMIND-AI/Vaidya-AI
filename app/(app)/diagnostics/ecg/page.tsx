"use client";

// DX-03: ECG worklist (cardiac diagnostics technician, persona 17).

import { EcgWorklist } from "@/components/diagnostics/ecg";
import { RoleOwner } from "@/components/diagnostics/shared";
import { MissionRow } from "@/components/game/home";
import { PageHeader } from "@/components/kit";
import { Skeleton } from "@/components/ui/skeleton";
import { dxApi } from "@/lib/adapters/diagnostics";
import { useQuery } from "@/lib/adapters/hooks";

export default function EcgPage() {
  const requests = useQuery("dx:ecg", () => dxApi.ecgRequests());
  return (
    <div>
      <PageHeader
        eyebrow="Diagnostics · Cardiac diagnostics"
        title="ECG worklist"
        description="Every ECG request in one list. Chest pain in the ER goes to the top with a 10-minute clock, and each tracing is filed to the patient record."
        actions={<RoleOwner name="Deepa Rao" role="Cardiac diagnostics technician" />}
      />
      <MissionRow className="mb-6" />
      {requests ? <EcgWorklist requests={requests} /> : <Skeleton className="h-[32rem] rounded-xl" />}
    </div>
  );
}
