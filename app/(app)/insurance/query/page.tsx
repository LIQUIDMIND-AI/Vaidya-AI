"use client";

// INS-03 (list): insurer queries waiting for a reply.

import { ClaimList } from "@/components/insurance/claim-list";
import { EngineLabel, PageHeader } from "@/components/kit";
import { data } from "@/lib/adapters/data";
import { useQuery } from "@/lib/adapters/hooks";

export default function QueryListPage() {
  const claims = useQuery("claims", () => data.claims());
  return (
    <>
      <PageHeader eyebrow={<EngineLabel engine="TradeGuard" />} title="Insurer queries" description="Paste or open an insurer's query. Vaidya drafts a point-by-point reply from the patient record and lists the documents to attach. You review, edit and send." />
      <ClaimList claims={claims?.filter((c) => c.stage === "query")} href={(c) => `/insurance/query/${c.id}`} cta="Draft the reply" empty="No insurer queries waiting. Every query has been answered." />
    </>
  );
}
