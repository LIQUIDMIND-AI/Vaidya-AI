"use client";

// CW-02: Scheme eligibility checker.
// Rules come from the scheme pages collected by the hospital's web crawler (knowledge hub document
// "pmjay-packages"). Every criterion names the rule it rests on, and the result is guidance only.

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeIndianRupee, Check, CircleCheck, CircleHelp, CircleX, FileCheck2, FileQuestion, Globe, Landmark, MessageSquareText, Scale, Send, ShieldCheck, Sparkles, type LucideIcon } from "lucide-react";
import { SourceChip, SourceChips } from "@/components/ai/citations";
import { Avatar, EngineLabel, Illustrative, Meter, Panel, StatusPill, type Tone } from "@/components/kit";
import { PatientLink, payerLabel } from "@/components/patient/patient-drawer";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { CriterionStatus, SchemeAssessment } from "@/data/caseworker";
import { caseworkerApi } from "@/lib/adapters/caseworker";
import { usePatients, useQuery } from "@/lib/adapters/hooks";
import { cite } from "@/lib/adapters/knowledge";
import { inr } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useUI } from "@/lib/store/ui";
import type { Patient } from "@/lib/types";
import { cn } from "@/lib/utils";

const DOC = "pmjay-packages";

const verdictMeta: Record<SchemeAssessment["verdict"], { tone: Tone; icon: LucideIcon; label: string; ring: string }> = {
  likely: { tone: "success", icon: CircleCheck, label: "Likely eligible", ring: "border-success/35" },
  possible: { tone: "warning", icon: CircleHelp, label: "May be eligible", ring: "border-warning/40" },
  unlikely: { tone: "neutral", icon: CircleX, label: "Unlikely to apply", ring: "border-border" },
};

const criterionMeta: Record<CriterionStatus, { tone: Tone; icon: LucideIcon; label: string }> = {
  met: { tone: "success", icon: CircleCheck, label: "Met" },
  notmet: { tone: "danger", icon: CircleX, label: "Not met" },
  needdoc: { tone: "warning", icon: FileQuestion, label: "Need document" },
};

export function SchemeChecker() {
  const patients = usePatients();
  const [pid, setPid] = useShared<string>("caseworker:schemePatient", "P003");
  const patient = patients.find((p) => p.id === pid);
  const result = useQuery(`caseworker:scheme:${pid}`, () => caseworkerApi.schemeAssessment(pid));
  const assessment = result && result.patientId === pid ? result : undefined;

  const scheme = patients.filter((p) => p.payer.type === "scheme");
  const others = patients.filter((p) => p.payer.type !== "scheme");

  return (
    <div className="space-y-6">
      {/* Patient picker */}
      <Panel bodyClassName="flex flex-wrap items-center gap-x-6 gap-y-4">
        <div className="min-w-0">
          <label htmlFor="scheme-patient" className="mb-1.5 block text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            Patient
          </label>
          <Select value={pid} onValueChange={setPid}>
            <SelectTrigger id="scheme-patient" className="h-9! w-72 bg-card" data-testid="scheme-patient">
              <SelectValue placeholder="Pick a patient" />
            </SelectTrigger>
            <SelectContent position="popper" className="max-h-80">
              <SelectGroup>
                <SelectLabel>Scheme card on file</SelectLabel>
                {scheme.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} <span className="text-muted-foreground">· {p.kind === "inpatient" ? `${p.ward}, bed ${p.bed}` : "OPD"}</span>
                  </SelectItem>
                ))}
              </SelectGroup>
              <SelectGroup>
                <SelectLabel>Other patients</SelectLabel>
                {others.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} <span className="text-muted-foreground">· {p.payer.type === "self" ? "Self-pay" : p.payer.name}</span>
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        {patient && (
          <div className="flex min-w-0 flex-1 items-center gap-3 border-border md:border-l md:pl-6">
            <Avatar name={patient.name} />
            <div className="min-w-0">
              <p className="text-sm">
                <PatientLink id={patient.id} name={patient.name} className="font-semibold" />
                <span className="tabular text-muted-foreground">
                  {" "}
                  · {patient.age} {patient.sex} · {patient.uhid}
                </span>
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {patient.diagnosis} · <span className="font-medium text-foreground/80">{payerLabel(patient)}</span>
              </p>
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-muted-foreground">Quick pick</span>
          {["P003", "P016", "P005"].map((id) => {
            const p = patients.find((x) => x.id === id);
            if (!p) return null;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setPid(id)}
                aria-pressed={pid === id}
                className={cn("rounded-full border px-2.5 py-1 text-xs font-medium transition-colors", pid === id ? "border-brand/40 bg-brand-soft text-brand-strong" : "border-border text-muted-foreground hover:bg-muted hover:text-foreground")}
              >
                {p.name}
              </button>
            );
          })}
        </div>
      </Panel>

      <AnimatePresence mode="wait">
        {!assessment || !patient ? (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            <Checking />
          </motion.div>
        ) : (
          <motion.div key={assessment.patientId} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <Result a={assessment} patient={patient} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Checking() {
  return (
    <div className="rounded-xl border border-brand/25 bg-card p-5" aria-busy data-testid="scheme-checking">
      <p className="flex items-center gap-2 text-sm font-medium">
        <Sparkles aria-hidden className="size-4 animate-pulse text-brand" /> Checking the record against the crawled scheme rules…
      </p>
      <div className="mt-4 space-y-3">
        {[70, 88, 60, 80].map((w, i) => (
          <div key={i} className="h-3 animate-pulse rounded bg-muted" style={{ width: `${w}%` }} />
        ))}
      </div>
    </div>
  );
}

function Result({ a, patient }: { a: SchemeAssessment; patient: Patient }) {
  const v = verdictMeta[a.verdict];
  const [sent, setSent] = useShared<Record<string, string>>("caseworker:schemeSent", {});
  const met = a.criteria.filter((c) => c.status === "met").length;
  const needed = a.documents.filter((d) => d.status === "needed");
  const citations = a.refs.filter((r) => !a.criteria.some((c) => c.ref === r)).map((r) => cite(DOC, r));

  const sendChecklist = () => {
    setSent((s) => ({ ...s, [`${a.patientId}:family`]: new Date().toISOString() }));
    useDemo.getState().addTimeline(a.patientId, `${a.scheme} document checklist sent to the family (${needed.length} document${needed.length === 1 ? "" : "s"} needed)`);
    toast({ kind: "info", title: "Checklist sent to the family", body: "Sent on WhatsApp in the patient's language (simulated in this prototype)." });
  };
  const sendToInsurance = () => {
    setSent((s) => ({ ...s, [`${a.patientId}:insurance`]: new Date().toISOString() }));
    useDemo.getState().addTask({ toCohort: "insurance", patientId: a.patientId, text: `${a.scheme} check for ${patient.name}: ${v.label.toLowerCase()}${a.pkg ? `, likely package ${a.pkg.code}` : ""}. ${needed.length} document${needed.length === 1 ? "" : "s"} still needed` });
    toast({ kind: "task", title: "Sent to the insurance desk", body: 'It is in their workspace under "From other teams".' });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]" data-testid="scheme-result" data-verdict={a.verdict}>
      <div className="space-y-6">
        {/* Verdict */}
        <section className={cn("overflow-hidden rounded-xl border bg-card shadow-[0_1px_2px_rgb(15_60_60/0.04)]", v.ring)}>
          <div className="flex flex-wrap items-start gap-4 p-5">
            <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", a.verdict === "likely" ? "bg-success-soft text-success" : a.verdict === "possible" ? "bg-warning-soft text-warning" : "bg-muted text-muted-foreground")}>
              <v.icon aria-hidden className="size-6" />
            </span>
            <div className="min-w-0 flex-1 basis-72">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg leading-tight font-semibold tracking-tight" data-testid="scheme-headline">
                  {a.headline}
                </h2>
                <EngineLabel engine="Patram" />
              </div>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Landmark aria-hidden className="size-3.5" /> {a.schemeLong}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-foreground/90">{a.summary}</p>
            </div>
            <div className="text-right">
              <p className="tabular text-2xl leading-none font-semibold">
                {met}
                <span className="text-base font-medium text-muted-foreground"> / {a.criteria.length}</span>
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">criteria met</p>
            </div>
          </div>
          <p className="flex items-start gap-2 border-t border-border/70 bg-surface/60 px-5 py-2.5 text-xs leading-relaxed text-muted-foreground" data-testid="scheme-disclaimer">
            <Scale aria-hidden className="mt-px size-3.5 shrink-0 text-brand" />
            <span>
              <span className="font-semibold text-foreground">For guidance; final decision by scheme authority.</span> Eligibility is confirmed only by the scheme's own verification at the help desk.
            </span>
          </p>
        </section>

        {/* Criteria */}
        <Panel
          title="Criteria checklist"
          description="Each rule is read from the crawled scheme pages and checked against the patient's record."
          action={
            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <Globe aria-hidden className="size-3" /> Crawled weekly
            </span>
          }
          flush
        >
          <ul className="divide-y divide-border/70">
            {a.criteria.map((c, i) => {
              const m = criterionMeta[c.status];
              return (
                <li key={i} data-testid="criterion" data-status={c.status} className="flex flex-wrap items-start gap-x-3 gap-y-2 px-4 py-3.5">
                  <m.icon aria-hidden className={cn("mt-0.5 size-[18px] shrink-0", c.status === "met" ? "text-success" : c.status === "notmet" ? "text-danger" : "text-warning")} />
                  <div className="min-w-0 flex-1 basis-64">
                    <p className="text-[13px] leading-snug font-medium">{c.text}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{c.detail}</p>
                    <SourceChip citation={cite(DOC, c.ref)} className="mt-2 border-transparent bg-transparent px-0 py-0 hover:bg-transparent" />
                  </div>
                  <StatusPill tone={m.tone} icon={m.icon}>
                    {m.label}
                  </StatusPill>
                </li>
              );
            })}
          </ul>
          {citations.length > 0 && (
            <div className="border-t border-border/70 bg-surface/50 px-4 py-3">
              <SourceChips citations={citations} label="Also read" />
            </div>
          )}
        </Panel>
      </div>

      <div className="space-y-6">
        {/* Package */}
        <Panel title="Likely package" action={<Illustrative>Demo rates</Illustrative>}>
          {a.pkg ? (
            <div>
              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                  <BadgeIndianRupee aria-hidden className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="tabular text-xs font-semibold tracking-wide text-brand-strong">{a.pkg.code}</p>
                  <p className="text-sm leading-snug font-medium">{a.pkg.name}</p>
                </div>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-surface/70 p-3">
                <div>
                  <dt className="text-[11px] text-muted-foreground">Package rate</dt>
                  <dd className="tabular mt-0.5 text-base font-semibold">{a.pkg.rate}</dd>
                </div>
                {a.pkg.estimate !== undefined && (
                  <div>
                    <dt className="text-[11px] text-muted-foreground">Estimate for this stay</dt>
                    <dd className="tabular mt-0.5 text-base font-semibold">{inr(a.pkg.estimate)}</dd>
                    <p className="text-[11px] text-muted-foreground">{a.pkg.estimateNote}</p>
                  </div>
                )}
              </dl>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{a.pkg.basis} Cashless: no deposit or advance may be collected for a covered package.</p>
              <SourceChips citations={[cite(DOC, a.pkg.ref), cite(DOC, "2.")]} className="mt-3" label={null} />
            </div>
          ) : (
            <p className="text-sm leading-relaxed text-muted-foreground">No package is suggested until the family's card is known. The insurance desk picks the package code from the discharge summary.</p>
          )}
          {a.cover && (
            <div className="mt-4 border-t border-border/70 pt-4">
              <div className="mb-1.5 flex items-baseline justify-between text-xs">
                <span className="font-medium">Family cover used this year</span>
                <span className="tabular text-muted-foreground">
                  {inr(a.cover.used)} of {inr(a.cover.limit)}
                </span>
              </div>
              <Meter value={a.cover.used} max={a.cover.limit} label="Family cover used this year" />
              <p className="mt-1.5 text-[11px] text-muted-foreground">Shared by the whole family; balance {inr(a.cover.limit - a.cover.used)}.</p>
            </div>
          )}
        </Panel>

        {/* Documents */}
        <Panel
          title="Documents needed"
          action={
            <StatusPill tone={needed.length ? "warning" : "success"} icon={needed.length ? FileQuestion : FileCheck2}>
              {needed.length ? `${needed.length} to collect` : "All on file"}
            </StatusPill>
          }
          flush
        >
          <ul className="divide-y divide-border/70">
            {a.documents.map((d) => (
              <li key={d.name} data-testid="scheme-doc" className="flex items-start gap-2.5 px-4 py-2.5">
                {d.status === "onfile" ? <FileCheck2 aria-hidden className="mt-0.5 size-4 shrink-0 text-success" /> : <FileQuestion aria-hidden className="mt-0.5 size-4 shrink-0 text-warning" />}
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] leading-snug">{d.name}</p>
                  {d.note && <p className="text-[11px] leading-snug text-muted-foreground">{d.note}</p>}
                </div>
                <span className={cn("shrink-0 text-[11px] font-medium", d.status === "onfile" ? "text-success" : "text-warning")}>{d.status === "onfile" ? "On file" : "Needed"}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2 border-t border-border/70 px-4 py-3">
            {sent[`${a.patientId}:family`] ? (
              <StatusPill tone="success" icon={Check} size="md">
                Checklist sent to family
              </StatusPill>
            ) : (
              <Button size="lg" className="flex-1" onClick={sendChecklist} disabled={!needed.length} data-testid="send-checklist">
                <MessageSquareText /> Send checklist to family
              </Button>
            )}
            {sent[`${a.patientId}:insurance`] ? (
              <StatusPill tone="success" icon={Check} size="md">
                Sent to insurance desk
              </StatusPill>
            ) : (
              <Button size="lg" variant="outline" className="flex-1" onClick={sendToInsurance} data-testid="send-insurance">
                <Send /> Send to insurance desk
              </Button>
            )}
          </div>
        </Panel>

        <button
          type="button"
          onClick={() => useUI.getState().openAsk("Which documents does a PM-JAY patient need at registration?")}
          className="flex w-full items-center gap-3 rounded-xl border border-dashed border-border px-4 py-3 text-left transition-colors hover:border-brand/40 hover:bg-brand-soft/40"
        >
          <ShieldCheck aria-hidden className="size-4 shrink-0 text-brand" />
          <span className="text-xs leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">Have a scheme question?</span> Ask Vaidya answers from the same crawled pages, with the page cited.
          </span>
        </button>
      </div>
    </div>
  );
}
