"use client";

// One OT case: SUR-02 WHO checklist, SUR-03 operation note dictation, SUR-04 implant and consumables log.

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ClipboardCheck, Mic, PackageCheck } from "lucide-react";
import { EmptyState, Field, Ring, StatusPill, scoreTone } from "@/components/kit";
import { PatientLink, payerLabel } from "@/components/patient/patient-drawer";
import { Button } from "@/components/ui/button";
import { OT_CHECKS } from "@/data/ot";
import { usePatient, useQuery } from "@/lib/adapters/hooks";
import { surgeonApi } from "@/lib/adapters/surgeon";
import { fmtDuration, fmtTime } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { K } from "@/lib/store/keys";
import { cn } from "@/lib/utils";
import { ImplantLog } from "./implant-log";
import { OpNote } from "./op-note";
import { readiness } from "./ot-board";
import { WhoChecklist, type WhoState } from "./who-checklist";

type Tab = "who" | "note" | "implants";

export function CaseView({ caseId }: { caseId: string }) {
  const detail = useQuery(`surgeon:case:${caseId}`, () => surgeonApi.caseDetail(caseId));
  const patient = usePatient(detail?.case.patientId);
  const [tab, setTab] = useState<Tab>("who");

  const [who] = useShared<WhoState>(`surgeon:who:${caseId}`, { confirmed: [], completed: {} });
  const noteStatus = useDemo((s) => s.drafts[`opnote-${caseId}`]?.status);
  const kv = useDemo((s) => s.kv);

  if (detail === undefined) return <div className="h-64 animate-pulse rounded-xl bg-muted/60" />;
  if (detail === null || !patient) {
    return (
      <EmptyState title="Case not found" body="This case is not on today's OT list.">
        <Button asChild variant="outline">
          <Link href="/surgeon">Back to the OT board</Link>
        </Button>
      </EmptyState>
    );
  }

  const c = detail.case;
  const r = readiness(c);
  const stepsDone = detail.who.filter((s) => who.completed[s.id]).length;
  const noteSigned = noteStatus === "approved" || noteStatus === "edited";
  const implants = detail.plan.items.filter((i) => i.kind === "implant");
  const scanned = implants.filter((i) => kv[K.implantStatus(i.serial)] === "used").length;

  const tabs: { id: Tab; label: string; fr: string; icon: typeof Check; status: string; done: boolean }[] = [
    { id: "who", label: "Safety checklist", fr: "WHO surgical safety checklist", icon: ClipboardCheck, status: `${stepsDone} of 3 steps`, done: stepsDone === 3 },
    { id: "note", label: "Operation note", fr: "Dictate, review, sign", icon: Mic, status: noteSigned ? "Signed" : "Not signed", done: noteSigned },
    { id: "implants", label: "Implants and consumables", fr: "Scan to patient, cover check", icon: PackageCheck, status: implants.length ? `${scanned} of ${implants.length} scanned` : "No implants", done: implants.length > 0 && scanned === implants.length },
  ];

  return (
    <div>
      <Link href="/surgeon" className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft aria-hidden className="size-3.5" /> OT board
      </Link>

      {/* Case header */}
      <section className="mb-5 rounded-xl border border-border bg-card p-4 shadow-[0_1px_2px_rgb(15_60_60/0.04)] md:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">
              {fmtTime(c.time)} · {c.theatre} · {fmtDuration(c.durationMins)} planned
            </p>
            <h1 className="mt-1 text-[1.6rem] leading-tight font-semibold tracking-tight">{c.procedure}</h1>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
              <PatientLink id={patient.id} name={patient.name} className="text-sm" />
              <span>
                · {patient.age} {patient.sex} · {patient.uhid} · Bed {patient.bed}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-[11px] font-medium text-muted-foreground">Readiness</p>
              <p className={cn("text-xs font-semibold", r.pct === 100 ? "text-success" : "text-warning")}>{r.pct === 100 ? "All 6 checks done" : `${r.total - r.ok} gap open`}</p>
            </div>
            <Ring value={r.pct} size={52} stroke={5} tone={scoreTone(r.pct)} label={`Readiness ${r.ok} of ${r.total} checks`}>
              <span className="text-xs">
                {r.ok}/{r.total}
              </span>
            </Ring>
          </div>
        </div>
        <dl className="mt-4 grid gap-x-6 gap-y-3 border-t border-border/70 pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Surgeon">{c.surgeon}</Field>
          <Field label="Anaesthesia">
            {c.anaesthesia} <span className="text-muted-foreground">· {c.anaesthetist}</span>
          </Field>
          <Field label="Payer">{payerLabel(patient)}</Field>
          <Field label="Allergies">{patient.allergies.length ? <StatusPill tone="danger">{patient.allergies.join(", ")}</StatusPill> : "None on record"}</Field>
        </dl>
        {r.pct < 100 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {OT_CHECKS.filter((k) => !c.checks[k.key].ok).map((k) => (
              <StatusPill key={k.key} tone="danger" size="md">
                {k.label}: {c.checks[k.key].note}
              </StatusPill>
            ))}
          </div>
        )}
      </section>

      {/* Section switcher */}
      <div role="tablist" aria-label="Case sections" className="mb-5 grid gap-2 sm:grid-cols-3">
        {tabs.map((t, i) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={active}
              data-testid={`case-tab-${t.id}`}
              onClick={() => setTab(t.id)}
              className={cn(
                "flex min-h-14 items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                active ? "border-brand/50 bg-brand-soft/50" : "border-border bg-card hover:bg-surface",
              )}
            >
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", t.done ? "bg-success-soft text-success" : active ? "bg-brand text-primary-foreground" : "bg-muted text-muted-foreground")}>
                {t.done ? <Check aria-hidden className="size-4" /> : <t.icon aria-hidden className="size-4" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-foreground">
                  {i + 1}. {t.label}
                </span>
                <span className="block truncate text-[11px] text-muted-foreground">{t.fr}</span>
              </span>
              <span className={cn("tabular shrink-0 text-[11px] font-medium", t.done ? "text-success" : "text-muted-foreground")}>{t.status}</span>
            </button>
          );
        })}
      </div>

      {tab === "who" && <WhoChecklist caseId={caseId} steps={detail.who} patient={patient} procedure={c.procedure} onDone={() => setTab("note")} />}
      {tab === "note" && <OpNote caseId={caseId} lines={detail.dictation} patient={patient} procedure={c.procedure} onSigned={() => setTab("implants")} />}
      {tab === "implants" && <ImplantLog detail={detail} patient={patient} />}
    </div>
  );
}
