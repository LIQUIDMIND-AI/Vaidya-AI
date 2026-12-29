"use client";

// FR-10: the same patient card in every workspace. The timeline shows events from all cohorts,
// which is the visible proof of "one source".

import { Fingerprint, Pill, ShieldAlert, UserRound } from "lucide-react";
import { Avatar, Field, StatusPill } from "@/components/kit";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { cohortLabels } from "@/data/personas";
import { usePatient } from "@/lib/adapters/hooks";
import { fmtDate, fmtTime, timeAgo } from "@/lib/format";
import { useUI } from "@/lib/store/ui";
import type { Cohort, Patient } from "@/lib/types";
import { cn } from "@/lib/utils";

export const cohortDot: Record<Cohort, string> = {
  doctor: "bg-brand",
  surgeon: "bg-info",
  nurse: "bg-success",
  frontdesk: "bg-warning",
  caseworker: "bg-xp",
  insurance: "bg-danger",
  pharmacy: "bg-chart-3",
  leadership: "bg-muted-foreground",
  icu: "bg-chart-5",
  diagnostics: "bg-chart-4",
  dietician: "bg-success",
  support: "bg-muted-foreground",
  operations: "bg-info",
  stores: "bg-chart-2",
};

const langLabel = { en: "English", hi: "Hindi", kn: "Kannada", ta: "Tamil" } as const;

export function payerLabel(p: Patient) {
  return p.payer.type === "self" ? "Self-pay" : p.payer.name;
}

export function PatientDrawer() {
  const id = useUI((s) => s.patientId);
  const close = useUI((s) => s.closePatient);
  const p = usePatient(id);
  return (
    <Sheet open={!!id} onOpenChange={(o) => !o && close()}>
      <SheetContent className="w-full gap-0 p-0 sm:max-w-[28rem]" data-testid="patient-drawer">
        {p && (
          <>
            <div className="border-b border-border bg-gradient-to-b from-brand-soft/60 to-transparent px-5 pt-5 pb-4 pr-12">
              <div className="flex items-center gap-3">
                <Avatar name={p.name} size="lg" />
                <div className="min-w-0">
                  <SheetTitle className="truncate text-base">{p.name}</SheetTitle>
                  <SheetDescription className="text-xs">
                    {p.age} years · {p.sex === "F" ? "Female" : "Male"} · speaks {langLabel[p.language]}
                  </SheetDescription>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <StatusPill tone="brand" icon={UserRound}>
                  {p.kind === "inpatient" ? `${p.ward} · bed ${p.bed}` : "OPD"}
                </StatusPill>
                <StatusPill tone="neutral" icon={null}>
                  {payerLabel(p)}
                </StatusPill>
              </div>
            </div>

            <div className="scrollbar-thin flex-1 space-y-5 overflow-y-auto px-5 py-4">
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                <Field label="UHID">
                  <span className="font-mono text-[13px]">{p.uhid}</span>
                </Field>
                <Field label="ABHA number">
                  <span className="inline-flex items-center gap-1 font-mono text-[13px]">
                    <Fingerprint aria-hidden className="size-3.5 text-muted-foreground" />
                    {p.abhaMasked}
                  </span>
                </Field>
                <Field label={p.payer.type === "scheme" ? "Scheme" : p.payer.type === "tpa" ? "TPA" : p.payer.type === "insurer" ? "Insurer" : "Payer"}>{payerLabel(p)}</Field>
                <Field label="Policy / card no.">{p.payer.policyNo ? <span className="font-mono text-[13px]">{p.payer.policyNo}</span> : "—"}</Field>
                <Field label="Treating doctor">{p.doctor ?? "—"}</Field>
                <Field label={p.kind === "inpatient" ? "Admitted" : "Visit"}>{p.admittedOn ? fmtDate(p.admittedOn) : "Today, OPD"}</Field>
                {p.diagnosis && (
                  <Field label={p.kind === "inpatient" ? "Diagnosis" : "Reason for visit"} className="col-span-2">
                    {p.diagnosis}
                  </Field>
                )}
              </dl>

              <div>
                <h3 className="mb-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Allergies</h3>
                {p.allergies.length ? (
                  <div className="flex flex-wrap gap-1.5">
                    {p.allergies.map((a) => (
                      <StatusPill key={a} tone="danger" icon={ShieldAlert} size="md">
                        {a}
                      </StatusPill>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No known allergies on record</p>
                )}
              </div>

              <div>
                <h3 className="mb-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Active medicines</h3>
                {p.activeMeds.length ? (
                  <ul className="space-y-1">
                    {p.activeMeds.map((m) => (
                      <li key={m} className="flex items-start gap-2 text-sm">
                        <Pill aria-hidden className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                        {m}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">None recorded</p>
                )}
              </div>

              <div>
                <div className="mb-2 flex items-baseline justify-between">
                  <h3 className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Timeline · all teams</h3>
                  <span className="text-[10.5px] text-muted-foreground">One source: every workspace writes here</span>
                </div>
                <ol data-testid="patient-timeline">
                  {p.timeline.map((e, i) => (
                    <li key={`${e.at}-${i}`} className="relative pb-4 pl-6 last:pb-0">
                      {i < p.timeline.length - 1 && <span className="absolute top-2 left-[4.5px] h-full w-px bg-border" />}
                      <span className={cn("absolute top-1.5 left-0 size-2.5 rounded-full ring-2 ring-card", cohortDot[e.cohort])} />
                      <p className="text-[13px] leading-snug">{e.text}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        <span className="font-medium text-foreground/70">{cohortLabels[e.cohort]}</span> · {e.actor} · <span title={`${fmtDate(e.at)} ${fmtTime(e.at)}`}>{timeAgo(e.at)}</span>
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

/** A patient's name as a button that opens the shared patient drawer. */
export function PatientLink({ id, name, className, children }: { id: string; name?: string; className?: string; children?: React.ReactNode }) {
  const open = useUI((s) => s.openPatient);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        open(id);
      }}
      className={cn("rounded-sm text-left font-medium text-foreground underline-offset-2 hover:text-brand hover:underline", className)}
    >
      {children ?? name}
    </button>
  );
}
