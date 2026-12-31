"use client";

// FILES-01: Patient files. Add a patient's reports and old notes, then ask Vaidya about them.

import { PageHeader } from "@/components/kit";
import { PatientFiles } from "@/components/files/workspace";
import { useSimPersona } from "@/components/sim/chrome";
import { caseFor } from "@/data/casefiles";
import { useHydrated } from "@/lib/store/sim";

export default function FilesPage() {
  const hydrated = useHydrated();
  const persona = useSimPersona();
  return (
    <>
      <PageHeader
        title="Patient files"
        description="Add a patient's reports, old consultations and scans, then ask about them. Every answer shows the sources it is grounded in."
      />
      {/* Wait for the saved persona, so the file that opens first is the one for their work. */}
      {hydrated && <PatientFiles key={persona?.id ?? "none"} startWith={caseFor(persona?.id).id} />}
    </>
  );
}
