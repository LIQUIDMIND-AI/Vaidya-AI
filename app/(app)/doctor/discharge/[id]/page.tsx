"use client";

// DOC-04: Discharge summary drafter. The draft shows the source for each section; tabs show the
// patient-friendly version in English, Kannada and Hindi. Signing tells the case worker and the
// insurance desk through the shared patient timeline.

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, CircleDashed, FileOutput, Languages, Printer } from "lucide-react";
import { AIDraftCard } from "@/components/ai/ai-draft-card";
import { Loading, PatientBanner } from "@/components/doctor/shared";
import { comingSoon, EmptyState, Panel, StatusPill } from "@/components/kit";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import type { PatientVersion } from "@/data/doctor";
import { dischargeDraftId, doctorApi, type DischargeBundle } from "@/lib/adapters/doctor";
import { useQuery } from "@/lib/adapters/hooks";
import { useDemo, useShared } from "@/lib/store/demo";
import { K } from "@/lib/store/keys";
import { cn } from "@/lib/utils";

export default function DischargePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const bundle = useQuery(`doctor:discharge:${id}`, () => doctorApi.discharge(id));

  if (bundle === null || (bundle && bundle.patient.kind !== "inpatient")) {
    return (
      <EmptyState title="No inpatient stay found" body="A discharge summary can be drafted only for a patient who is admitted.">
        <Button asChild variant="outline">
          <Link href="/doctor/discharge">Back to discharge summaries</Link>
        </Button>
      </EmptyState>
    );
  }
  if (!bundle) {
    return (
      <div className="space-y-4">
        <Loading rows={2} />
        <Loading rows={6} />
      </div>
    );
  }
  return <Drafter bundle={bundle} />;
}

function Drafter({ bundle }: { bundle: DischargeBundle }) {
  const { patient, row, draft, sectionSources, recordSources, versions } = bundle;
  const likely = !!row?.likelyDischarge;
  const saved = useDemo((s) => s.drafts[dischargeDraftId(patient.id)]);
  const [signedFact, setSigned] = useShared<boolean>(K.summarySigned(patient.id), false);
  const [finalApproval] = useShared<boolean>(K.finalApproval(patient.id), false);
  const [medsReady] = useShared<boolean>(K.dischargeMeds(patient.id), false);
  const signed = signedFact || saved?.status === "approved" || saved?.status === "edited";
  const insured = patient.payer.type !== "self";
  const where = `${patient.ward}, bed ${patient.bed}`;

  const onApproved = () => {
    setSigned(true);
    useDemo.getState().addTask({ toCohort: "caseworker", patientId: draft.patientId, text: `Discharge summary signed for ${patient.name} (${where}): discharge paperwork can start` });
    toast({ kind: "task", title: "Sent to the case worker", body: `${patient.name}: summary signed. ${insured ? "The insurance desk can see it on the patient timeline." : "Billing can prepare the final bill."}` });
  };

  const steps: { label: string; detail: string; done: boolean }[] = [
    { label: "Doctor signs the summary", detail: signed ? `Signed${saved?.reviewedBy ? ` by ${saved.reviewedBy}` : ""}` : "Waiting for you", done: signed },
    { label: "Case worker starts discharge paperwork", detail: signed ? "Task is in the case workers' inbox" : "Starts when you sign", done: signed },
    ...(insured ? [{ label: "Insurance desk sends the final bill for approval", detail: finalApproval ? `Final approval received from ${patient.payer.name}` : `${patient.payer.name}: uses the signed summary`, done: finalApproval }] : []),
    { label: "Pharmacy packs the discharge medicines", detail: medsReady ? "Medicines are ready at the ward" : "From the medicines list in the summary", done: medsReady },
  ];

  return (
    <div data-testid="discharge-drafter">
      <Link href="/doctor/discharge" className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" /> Discharge summaries
      </Link>
      <PatientBanner patient={patient}>
        {row && <span className="text-xs text-muted-foreground">Day {row.day} of stay</span>}
        {signed ? (
          <StatusPill tone="success">Summary signed</StatusPill>
        ) : likely ? (
          <StatusPill tone="info" icon={FileOutput}>
            Likely discharge today
          </StatusPill>
        ) : (
          <StatusPill tone="neutral" icon={CircleDashed}>
            Not marked for discharge
          </StatusPill>
        )}
      </PatientBanner>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <AIDraftCard
          draft={draft}
          title={`Discharge summary · ${patient.name}`}
          subtitle={`Drafted from the case sheet, lab results and medication chart · ${patient.doctor}`}
          approveLabel="Sign summary"
          sectionSources={sectionSources}
          recordSources={recordSources}
          timelineText={`Discharge summary signed by ${patient.doctor}. Case worker and insurance desk can proceed.`}
          trackEvents={["discharge.signed"]}
          approveDisabled={!likely && !signed ? "This patient has not been marked fit for discharge at a ward round" : false}
          onApproved={onApproved}
        >
          <PatientVersions versions={versions} name={patient.name} />
        </AIDraftCard>

        <div className="grid min-w-0 gap-5 md:grid-cols-2 xl:grid-cols-1">
          {row && (
            <Panel title="This morning's ward round" description="From the case sheet">
              <p className="text-[13px] leading-relaxed">{row.round}</p>
              <p className="mt-2 text-xs text-muted-foreground">{patient.diagnosis}</p>
            </Panel>
          )}
          <Panel title="What happens when you sign" description="One patient record, so every team sees the same thing." data-testid="discharge-steps">
            <ol className="space-y-0">
              {steps.map((s, i) => (
                <li key={s.label} className="relative flex gap-3 pb-3.5 last:pb-0">
                  {i < steps.length - 1 && <span aria-hidden className={cn("absolute top-5 left-[9px] h-[calc(100%-1.25rem)] w-px", s.done ? "bg-success/40" : "bg-border")} />}
                  <span className={cn("mt-0.5 grid size-[19px] shrink-0 place-items-center rounded-full", s.done ? "bg-success-soft text-success" : "bg-muted text-muted-foreground")}>
                    {s.done ? <Check aria-hidden className="size-3" /> : <CircleDashed aria-hidden className="size-3" />}
                  </span>
                  <div className="min-w-0">
                    <p className={cn("text-[13px] leading-snug", s.done ? "font-medium" : "text-foreground/85")}>{s.label}</p>
                    <p className="text-[11.5px] leading-snug text-muted-foreground">{s.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
            {signed && (
              <Button asChild variant="outline" size="lg" className="mt-4 w-full">
                <Link href="/doctor/discharge">
                  Next summary <ArrowRight />
                </Link>
              </Button>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Patient-friendly version, by language                                                       */
/* ------------------------------------------------------------------------------------------ */

const englishName: Record<PatientVersion["lang"], string> = { en: "English", kn: "Kannada", hi: "Hindi" };

function PatientVersions({ versions, name }: { versions: PatientVersion[]; name: string }) {
  const [lang, setLang] = useState<PatientVersion["lang"]>(versions[0]?.lang ?? "en");
  const v = versions.find((x) => x.lang === lang) ?? versions[0];
  if (!v) return null;
  return (
    <div data-testid="patient-version">
      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="min-w-0 flex-1">
          <h4 className="flex items-center gap-1.5 text-[13px] font-semibold">
            <Languages aria-hidden className="size-4 text-brand" /> Version for the patient
          </h4>
          <p className="text-xs text-muted-foreground">Plain words, written from the summary above. It is handed over with the signed summary.</p>
        </div>
        <div role="tablist" aria-label="Language of the patient version" className="inline-flex rounded-lg border border-border bg-background p-0.5">
          {versions.map((x) => {
            const active = x.lang === v.lang;
            return (
              <button
                key={x.lang}
                role="tab"
                type="button"
                aria-selected={active}
                data-testid={`version-${x.lang}`}
                onClick={() => setLang(x.lang)}
                className={cn("inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30", active ? "bg-brand text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}
              >
                <span lang={x.lang === "en" ? undefined : x.lang}>{x.label}</span>
                {x.lang !== "en" && <span className={cn("text-[10.5px] font-normal", active ? "opacity-85" : "opacity-70")}>{englishName[x.lang]}</span>}
              </button>
            );
          })}
        </div>
      </div>
      <div role="tabpanel" className="rounded-xl border border-border/80 bg-surface px-4 py-3.5">
        <p lang={v.lang === "en" ? undefined : v.lang} className={cn("max-w-3xl whitespace-pre-line text-foreground/90", v.lang === "en" ? "text-sm leading-relaxed" : "text-[15px] leading-loose")}>
          {v.text}
        </p>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] text-muted-foreground">{v.lang === "en" ? "Kannada and Hindi versions say the same thing." : "The English tab shows the same text in English."}</p>
        <Button size="sm" variant="ghost" onClick={() => comingSoon(`Printing the patient sheet for ${name}`)}>
          <Printer /> Print patient sheet
        </Button>
      </div>
    </div>
  );
}
