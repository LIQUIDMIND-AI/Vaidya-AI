"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EmptyState, Ring, WaitChip, scoreTone } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { patientById } from "@/data/patients";
import { inr } from "@/lib/format";
import type { Claim } from "@/lib/types";

/** A simple list of claims that link into one of the insurance tools. */
export function ClaimList({ claims, href, cta, empty, showReadiness }: { claims: Claim[] | undefined; href: (c: Claim) => string; cta: string; empty: string; showReadiness?: boolean }) {
  if (claims && claims.length === 0) return <EmptyState title={empty} />;
  return (
    <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {(claims ?? []).map((c) => {
        const p = patientById(c.patientId);
        return (
          <li key={c.id} className="group relative flex flex-col rounded-xl border border-border bg-card p-4 transition-all hover:border-brand/40 hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                {p && <PatientLink id={p.id} name={p.name} className="relative z-10 text-sm" />}
                <p className="text-xs text-muted-foreground">
                  {c.payer} · <span className="font-mono">{c.id}</span>
                </p>
              </div>
              {showReadiness && (
                <Ring value={c.readiness} size={42} tone={scoreTone(c.readiness)} label={`Readiness ${c.readiness}`}>
                  {c.readiness}
                </Ring>
              )}
            </div>
            <p className="mt-2.5 text-[13px] leading-snug text-foreground/85">{c.procedure}</p>
            <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-3">
              <span className="tabular text-sm font-semibold">{inr(c.amount)}</span>
              <WaitChip>{c.daysWaiting === 0 ? "today" : `${c.daysWaiting} d waiting`}</WaitChip>
            </div>
            <Link href={href(c)} className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-brand after:absolute after:inset-0 after:rounded-xl">
              {cta} <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
