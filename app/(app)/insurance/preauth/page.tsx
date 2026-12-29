"use client";

// INS-02 (list): pre-auth drafts waiting to be checked and sent.

import { ClaimList } from "@/components/insurance/claim-list";
import { EngineLabel, PageHeader } from "@/components/kit";
import { data } from "@/lib/adapters/data";
import { useQuery } from "@/lib/adapters/hooks";

export default function PreauthListPage() {
  const claims = useQuery("claims", () => data.claims());
  return (
    <>
      <PageHeader eyebrow={<EngineLabel engine="TradeGuard" />} title="Pre-auth builder" description="Each file is built from the patient record and checked against that insurer's rules before it is sent. The readiness score shows how likely it is to pass without a query." />
      <ClaimList claims={claims?.filter((c) => c.stage === "draft")} href={(c) => `/insurance/preauth/${c.id}`} cta="Open builder" empty="No pre-auth drafts waiting. New admissions with insurance appear here." showReadiness />
    </>
  );
}
