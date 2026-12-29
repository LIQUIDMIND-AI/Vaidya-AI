"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { patientById } from "@/data/patients";
import { useDemo } from "@/lib/store/demo";
import { K } from "@/lib/store/keys";
import type { Claim, ClaimStage } from "@/lib/types";

export const STAGES: { id: ClaimStage; label: string; hint: string }[] = [
  { id: "draft", label: "Pre-auth draft", hint: "Being built and checked" },
  { id: "sent", label: "Sent", hint: "With the insurer" },
  { id: "query", label: "Insurer query", hint: "Needs our reply" },
  { id: "approved", label: "Approved", hint: "Patient in treatment" },
  { id: "finalBill", label: "Final bill", hint: "Awaiting discharge approval" },
  { id: "settled", label: "Settled", hint: "Paid in full" },
  { id: "deducted", label: "Deducted", hint: "Paid with deductions" },
];

export const stageLabel = (s: ClaimStage) => STAGES.find((x) => x.id === s)!.label;

/** Where a claim card leads, by stage. */
export function claimHref(c: Claim): string {
  if (c.stage === "draft") return `/insurance/preauth/${c.id}`;
  if (c.stage === "query") return `/insurance/query/${c.id}`;
  if (c.stage === "deducted") return `/insurance/insights?claim=${c.id}`;
  if (c.stage === "approved" || c.stage === "finalBill") return `/insurance/coding/${c.id}`;
  return `/insurance`;
}

export function setClaimStage(claim: Claim, stage: ClaimStage, note?: string) {
  const s = useDemo.getState();
  s.setKV(K.claimStage(claim.id), stage);
  const p = patientById(claim.patientId);
  if (p && note) s.addTimeline(p.id, note, { refId: claim.id });
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
      <ArrowLeft className="size-3.5" /> {children}
    </Link>
  );
}
