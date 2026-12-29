"use client";

// SUR-02, SUR-03, SUR-04: one OT case (WHO checklist, operation note, implant log).

import { use } from "react";
import { CaseView } from "@/components/surgeon/case-view";

export default function SurgeonCasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <CaseView caseId={id} />;
}
