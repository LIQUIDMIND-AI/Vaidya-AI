"use client";

// INS-04 (list): approved discharge summaries waiting for codes.

import { ClaimList } from "@/components/insurance/claim-list";
import { EngineLabel, PageHeader } from "@/components/kit";
import { data } from "@/lib/adapters/data";
import { useQuery } from "@/lib/adapters/hooks";
import { insuranceApi } from "@/lib/adapters/insurance";

export default function CodingListPage() {
  const claims = useQuery("claims", () => data.claims());
  const cases = useQuery("coding-cases", () => insuranceApi.codingCases());
  const ids = new Set((cases ?? []).map((c) => c.claimId));
  return (
    <>
      <PageHeader eyebrow={<EngineLabel engine="TradeGuard" />} title="Coding assistant" description="Suggested ICD-10 and package codes from the approved discharge summary. Each code shows the words in the summary it rests on. You accept or change every one." />
      <ClaimList claims={claims && cases ? claims.filter((c) => ids.has(c.id)) : undefined} href={(c) => `/insurance/coding/${c.id}`} cta="Review suggested codes" empty="No discharge summaries waiting for codes." />
    </>
  );
}
