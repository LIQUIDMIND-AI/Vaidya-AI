"use client";

// DOC-02: Pre-visit brief (one screen, every item links to its source).
// DOC-03: Ambient scribe: consent, scripted consult, then a structured note in an AI draft card.

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CircleCheck, ClipboardList, FileSearch, FlaskConical, History, MessageSquareText, Pill, ScanText, Stethoscope, type LucideIcon } from "lucide-react";
import { AIDraftCard } from "@/components/ai/ai-draft-card";
import { Scribe } from "@/components/ai/scribe";
import { Loading, OpdStatusPill, PatientBanner, useOpdStatuses } from "@/components/doctor/shared";
import { EmptyState, Panel, StatusPill } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { CONSENT_TEXT, type Brief, type BriefItem, type SourceRef } from "@/data/doctor";
import { consultKey, doctorApi, isShared, noteDraftId, type VisitBundle } from "@/lib/adapters/doctor";
import { useQuery } from "@/lib/adapters/hooks";
import { fmtTime, todayAt } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useUI } from "@/lib/store/ui";
import { cn } from "@/lib/utils";

export default function VisitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const bundle = useQuery(`doctor:visit:${id}`, () => doctorApi.visit(id));

  if (bundle === null) {
    return (
      <EmptyState title="Patient not found" body="This patient is not on today's list.">
        <Button asChild variant="outline">
          <Link href="/doctor">Back to today</Link>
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
  return <Visit bundle={bundle} />;
}

function Visit({ bundle }: { bundle: VisitBundle }) {
  const { patient, slot, brief } = bundle;
  const statuses = useOpdStatuses(slot ? [{ ...slot, patient }] : undefined);
  const status = slot ? statuses[patient.id] : undefined;
  const itemCount = Object.values(brief).reduce((n, list) => n + list.length, 0);

  return (
    <div data-testid="doctor-visit">
      <Link href="/doctor" className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" /> Today&apos;s list
      </Link>
      <PatientBanner patient={patient}>
        {slot && (
          <span className="text-xs text-muted-foreground">
            {slot.visit} visit · <span className="tabular">{fmtTime(todayAt(slot.time[0], slot.time[1]))}</span>
          </span>
        )}
        {status && <OpdStatusPill status={status} />}
        {isShared(patient.id) && (
          <Button size="sm" variant="outline" onClick={() => useUI.getState().openPatient(patient.id)}>
            <History /> Full record
          </Button>
        )}
      </PatientBanner>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <Panel
          title="Pre-visit brief"
          description={`${itemCount} items gathered from the record before the patient walked in. Open any source to see the words it rests on.`}
          action={<StatusPill tone="brand">Ready</StatusPill>}
          flush
          data-testid="previsit-brief"
        >
          <BriefBody brief={brief} />
        </Panel>

        <Consult bundle={bundle} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* DOC-02: the brief                                                                           */
/* ------------------------------------------------------------------------------------------ */

const sections: { key: keyof Brief; label: string; icon: LucideIcon; empty: string }[] = [
  { key: "reason", label: "Reason for visit", icon: MessageSquareText, empty: "No reason recorded at check-in." },
  { key: "lastVisit", label: "Last visit", icon: History, empty: "No earlier visit on record." },
  { key: "problems", label: "Active problems", icon: ClipboardList, empty: "No active problems on record." },
  { key: "medicines", label: "Medicines", icon: Pill, empty: "No medicines on record." },
  { key: "abnormal", label: "Abnormal results and vitals", icon: FlaskConical, empty: "No result outside its range." },
  { key: "scanned", label: "Read from old scanned reports", icon: ScanText, empty: "No scanned reports are attached to this record." },
];

function BriefBody({ brief }: { brief: Brief }) {
  return (
    <div className="divide-y divide-border/70">
      {sections.map((s) => (
        <section key={s.key} className="px-4 py-3.5" data-testid="brief-section">
          <h3 className="mb-2 flex items-center gap-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            <s.icon aria-hidden className="size-3.5" />
            {s.label}
          </h3>
          {brief[s.key].length === 0 ? (
            <p className="text-[13px] text-muted-foreground">{s.empty}</p>
          ) : (
            <ul className="space-y-2.5">
              {brief[s.key].map((item, i) => (
                <BriefRow key={i} item={item} />
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

const sourceIcon: Record<SourceRef["kind"], LucideIcon> = { record: ClipboardList, lab: FlaskConical, scan: ScanText, frontdesk: MessageSquareText, pharmacy: Pill, nursing: Stethoscope };

function BriefRow({ item }: { item: BriefItem }) {
  const [open, setOpen] = useState(false);
  const SI = sourceIcon[item.source.kind];
  return (
    <li data-testid="brief-item">
      <div className="flex flex-wrap items-start gap-x-3 gap-y-1.5">
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 text-[13px] leading-snug font-medium">
            {item.text}
            {item.tone === "danger" && <StatusPill tone="danger">Alert</StatusPill>}
            {item.tone === "warning" && <StatusPill tone="warning">Outside range</StatusPill>}
          </p>
          {item.detail && <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{item.detail}</p>}
        </div>
        <button
          type="button"
          aria-expanded={open}
          data-testid="brief-source"
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "inline-flex h-6 shrink-0 items-center gap-1 rounded-full border px-2 text-[11px] font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
            open ? "border-brand/40 bg-brand-soft text-brand-strong" : "border-border bg-background text-muted-foreground hover:border-brand/40 hover:text-foreground",
          )}
        >
          <SI aria-hidden className="size-3" />
          {item.source.label}
        </button>
      </div>
      {open && (
        <div className="mt-2 rounded-lg border border-border/80 bg-surface px-3 py-2.5">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <FileSearch aria-hidden className="size-3" /> {item.source.where}
          </p>
          <p className="mt-1 border-l-2 border-brand/40 pl-2.5 font-mono text-[12px] leading-relaxed text-foreground/85">{item.source.excerpt}</p>
        </div>
      )}
    </li>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* DOC-03: scribe and note                                                                     */
/* ------------------------------------------------------------------------------------------ */

function Consult({ bundle }: { bundle: VisitBundle }) {
  const { patient, slot, template, script, note } = bundle;
  const [captured, setCaptured] = useShared<boolean>(consultKey(patient.id), false);
  const saved = useDemo((s) => s.drafts[noteDraftId(patient.id)]);
  const signedNow = saved?.status === "approved" || saved?.status === "edited";
  // Earlier patients on the list: the consult is over and the note is either waiting or signed.
  const seedSigned = slot?.status === "done" && !saved;
  const hasNote = captured || slot?.status === "note-to-sign" || slot?.status === "done" || !!saved;
  const title = `Consultation note · ${patient.name}`;

  // The shared scribe owns the consent step; the audit entry is written here when it is confirmed.
  const onConsent = (e: React.MouseEvent) => {
    if (!(e.target as HTMLElement).closest('[data-testid="scribe-consent"]')) return;
    useDemo.getState().addAudit({ action: "acknowledged", targetId: `consent:${patient.id}`, target: `Consent for ambient scribe · ${patient.name}`, note: "Patient told about listening and agreed; confirmed by the doctor before listening started" });
  };

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl border border-border bg-card px-4 py-2.5 text-xs text-muted-foreground">
        <span className="font-semibold text-foreground">{template.name} template</span>
        <span>Vaidya structures the note under:</span>
        <span className="flex flex-wrap gap-1.5">
          {template.prompts.map((p) => (
            <span key={p} className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-foreground/80">
              {p}
            </span>
          ))}
        </span>
      </div>

      {!hasNote && (
        <div onClickCapture={onConsent}>
          <Scribe lines={script} consent={CONSENT_TEXT} onEnd={() => setCaptured(true)} title={`Ambient scribe · ${patient.name}`} lineDelayMs={1300} />
        </div>
      )}

      {hasNote && captured && (
        <p className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs text-muted-foreground">
          <CircleCheck aria-hidden className="size-4 text-success" />
          <span>
            Consult captured ({script.length} lines, English and Hindi). The recording is not kept once the note is signed.
          </span>
        </p>
      )}

      {hasNote &&
        (seedSigned ? (
          <SignedNote title={title} content={note.content} doctor={patient.doctor ?? "the doctor"} time={slot ? fmtTime(todayAt(slot.time[0], slot.time[1] + 12)) : undefined} />
        ) : (
          <AIDraftCard
            draft={note}
            title={title}
            subtitle={`Written from the consult and the record · ${template.name} template`}
            approveLabel="Sign note"
            recordSources={["Consult transcript", "Electronic record", "Pharmacy profile", "Nursing triage"]}
            timelineText={`Consultation note signed by ${patient.doctor}`}
            trackEvents={["note.reviewed"]}
          />
        ))}

      {hasNote && (signedNow || seedSigned) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-success/30 bg-success-soft/50 px-4 py-3">
          <p className="text-[13px]">
            <span className="font-semibold">Note signed.</span> <span className="text-muted-foreground">It is on the patient record, with your name and the time.</span>
          </p>
          <Button asChild size="lg">
            <Link href="/doctor">
              Next patient <ArrowRight />
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}

/** A note signed earlier today: shown as a record, not as a draft. */
function SignedNote({ title, content, doctor, time }: { title: string; content: Record<string, string>; doctor: string; time?: string }) {
  return (
    <Panel title={title} description={`Signed by ${doctor}${time ? ` at ${time}` : ""}`} action={<StatusPill tone="success">Signed</StatusPill>} bodyClassName="space-y-4" data-testid="signed-note">
      {Object.entries(content).map(([k, v]) => (
        <div key={k}>
          <h4 className="mb-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{k}</h4>
          <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/90">{v.replace(/\s*\([^)]*(?:Please|to be listed)[^)]*\)/g, "")}</p>
        </div>
      ))}
    </Panel>
  );
}
