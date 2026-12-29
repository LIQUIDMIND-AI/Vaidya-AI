"use client";

// Small pieces shared by the Doctors workspace screens (DOC-01 to DOC-05, SPEC-01).

import Link from "next/link";
import { CircleCheck, CircleDot, Clock, FilePen, type LucideIcon } from "lucide-react";
import { Avatar, StatusPill, type Tone } from "@/components/kit";
import { PatientLink, payerLabel } from "@/components/patient/patient-drawer";
import { usePersona } from "@/components/shell/app-shell";
import { consultKey, dischargeDraftId, isShared, noteDraftId, type InpatientRow, type OpdRow } from "@/lib/adapters/doctor";
import { K } from "@/lib/store/keys";
import { useDemo, useShared } from "@/lib/store/demo";
import type { OpdStatus } from "@/data/doctor";
import type { Patient, Specialty } from "@/lib/types";
import { cn } from "@/lib/utils";

/** The specialty view in use. Doctor personas carry it; leadership can browse any view. */
export function useSpecialty(): [Specialty, boolean] {
  const persona = usePersona();
  const [browse] = useShared<Specialty>("doctor:viewSpecialty", "general");
  const isDoctor = persona.cohort === "doctor";
  return [isDoctor ? (persona.specialty ?? "general") : browse, isDoctor];
}

export const opdStatusMeta: Record<OpdStatus, { label: string; tone: Tone; icon: LucideIcon }> = {
  waiting: { label: "Waiting", tone: "neutral", icon: Clock },
  "in-consult": { label: "In consult", tone: "info", icon: CircleDot },
  "note-to-sign": { label: "Note to sign", tone: "warning", icon: FilePen },
  done: { label: "Done", tone: "success", icon: CircleCheck },
};

export function OpdStatusPill({ status }: { status: OpdStatus }) {
  const m = opdStatusMeta[status];
  return (
    <StatusPill tone={m.tone} icon={m.icon}>
      {m.label}
    </StatusPill>
  );
}

const reviewed = (s?: string) => s === "approved" || s === "edited";

/** Live OPD status: the seed status, moved on by what has happened in this demo session. */
export function useOpdStatuses(rows: OpdRow[] | undefined): Record<string, OpdStatus> {
  const drafts = useDemo((s) => s.drafts);
  const kv = useDemo((s) => s.kv);
  const out: Record<string, OpdStatus> = {};
  for (const r of rows ?? []) {
    if (reviewed(drafts[noteDraftId(r.patientId)]?.status)) out[r.patientId] = "done";
    else if (kv[consultKey(r.patientId)] && r.status !== "done") out[r.patientId] = "note-to-sign";
    else out[r.patientId] = r.status;
  }
  return out;
}

/** Which inpatients have a signed discharge summary. */
export function useSummarySigned(rows: InpatientRow[] | undefined): Record<string, boolean> {
  const drafts = useDemo((s) => s.drafts);
  const kv = useDemo((s) => s.kv);
  const out: Record<string, boolean> = {};
  for (const r of rows ?? []) out[r.patientId] = !!kv[K.summarySigned(r.patientId)] || reviewed(drafts[dischargeDraftId(r.patientId)]?.status);
  return out;
}

/** Patient name: opens the shared drawer for the 40 shared patients, the visit page for the rest. */
export function PatientName({ patient, className }: { patient: Patient; className?: string }) {
  if (isShared(patient.id)) return <PatientLink id={patient.id} name={patient.name} className={className} />;
  return (
    <Link href={patient.kind === "opd" ? `/doctor/patient/${patient.id}` : `/doctor/discharge/${patient.id}`} className={cn("font-medium text-foreground underline-offset-2 hover:text-brand hover:underline", className)}>
      {patient.name}
    </Link>
  );
}

const langName = { en: "English", hi: "Hindi", kn: "Kannada", ta: "Tamil" } as const;

/** The strip at the top of a patient screen: who this is, payer, language and allergies. */
export function PatientBanner({ patient, children }: { patient: Patient; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-border bg-card px-4 py-3.5 shadow-[0_1px_2px_rgb(15_60_60/0.04)]">
      <Avatar name={patient.name} size="lg" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <PatientName patient={patient} className="text-base font-semibold" />
          <span className="text-sm text-muted-foreground">
            {patient.age} {patient.sex}
          </span>
          {patient.allergies.length > 0 ? (
            <StatusPill tone="danger">Allergy on record: {patient.allergies.join(", ")}</StatusPill>
          ) : (
            <StatusPill tone="neutral" icon={null}>
              No allergies on record
            </StatusPill>
          )}
        </div>
        <p className="mt-1 flex flex-wrap gap-x-2 text-xs text-muted-foreground">
          <span className="tabular">{patient.uhid}</span>
          <span>· {payerLabel(patient)}</span>
          <span>· Speaks {langName[patient.language]}</span>
          {patient.ward && (
            <span>
              · {patient.ward}, bed {patient.bed}
            </span>
          )}
        </p>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

/** Loading placeholder for a page section. */
export function Loading({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn("space-y-3 rounded-xl border border-border bg-card p-4", className)} aria-busy>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-9 animate-pulse rounded-lg bg-muted" style={{ width: `${92 - i * 9}%` }} />
      ))}
    </div>
  );
}
