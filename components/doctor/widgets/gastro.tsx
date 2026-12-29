"use client";

// SPEC-05: Gastroenterology widget. Endoscopy list with bowel-prep check-in status, endoscopy
// report draft, scope reprocessing log with scan-to-patient trace.

import { useState } from "react";
import { BellRing, ChevronDown, CircleAlert, CircleCheck, CircleDashed, Clock, MessageCircle, PhoneCall, RotateCcw, ScanBarcode, type LucideIcon } from "lucide-react";
import { SourceChips } from "@/components/ai/citations";
import { StatusPill, type Tone } from "@/components/kit";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import type { EndoCase, PrepState, ScopeLog } from "@/data/specialties";
import { doctorApi, findPatient, isShared } from "@/lib/adapters/doctor";
import { useQuery } from "@/lib/adapters/hooks";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import type { Citation } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Loading, PatientName } from "../shared";
import { Box, Row, RowList, SubHead, WidgetFrame } from "./kit";
import { ReportDraft } from "./report";

const needsAction = (p: PrepState) => p === "partial" || p === "no-reply";

export function GastroWidget() {
  const data = useQuery("doctor:gastro", () => doctorApi.gastro());
  const [prepState] = useShared<Record<string, string>>("doctor:gastro:prep", {});
  const [scopeState] = useShared<Record<string, string>>("doctor:gastro:scopes", {});
  const drafts = useDemo((s) => s.drafts);
  if (!data) return <Loading className="mb-6" />;
  const prepOpen = data.list.filter((c) => needsAction(c.prep) && !prepState[c.id]).length;
  const scopeOpen = data.scopes.filter((s) => s.status !== "complete" && !scopeState[s.id]).length;
  const reportOpen = ["approved", "edited"].includes(drafts[data.report.draftId]?.status ?? "") ? 0 : 1;
  return (
    <WidgetFrame
      id="gastroenterology"
      title="Endoscopy desk"
      subtitle="Who is ready for today's list, the report drafted from the findings you entered, and a reprocessing record for every scope."
      icon="Microscope"
      tabs={[
        { id: "list", label: "Endoscopy list", icon: "ListChecks", count: prepOpen, tone: "warning" },
        { id: "report", label: "Endoscopy report", icon: "FileText", count: reportOpen },
        { id: "scopes", label: "Scope reprocessing", icon: "ScanBarcode", count: scopeOpen, tone: "warning" },
      ]}
    >
      {(tab) =>
        tab === "list" ? (
          <EndoList cases={data.list} />
        ) : tab === "report" ? (
          <div>
            <SubHead title="Endoscopy report draft" hint="Written from the structured findings entered after the procedure. Vaidya does not read endoscopy images; the images listed are the ones the doctor selected." />
            <ReportDraft draftId={data.report.draftId} title={`Colonoscopy report · ${data.report.name}`} subtitle={data.report.meta} patientId={data.report.patientId} timelineText="Colonoscopy report signed" recordSources={["Endoscopy structured findings", "Scope scan", "Bowel-prep check-in", "Anaesthesia record"]} />
          </div>
        ) : (
          <Scopes scopes={data.scopes} citation={data.citation} />
        )
      }
    </WidgetFrame>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Endoscopy list with bowel-prep check-in                                                     */
/* ------------------------------------------------------------------------------------------ */

const prepMeta: Record<PrepState, { label: string; tone: Tone; icon: LucideIcon }> = {
  complete: { label: "Prep complete", tone: "success", icon: CircleCheck },
  fasting: { label: "Fasting confirmed", tone: "success", icon: CircleCheck },
  partial: { label: "Prep incomplete", tone: "warning", icon: CircleAlert },
  "no-reply": { label: "No reply", tone: "danger", icon: BellRing },
  pending: { label: "Check-in due", tone: "neutral", icon: Clock },
};

function EndoList({ cases }: { cases: EndoCase[] }) {
  const [state, setState] = useShared<Record<string, string>>("doctor:gastro:prep", {});
  const act = (c: EndoCase) => {
    const patientId = c.patientId && isShared(c.patientId) ? c.patientId : undefined;
    if (c.prep === "partial") {
      setState((s) => ({ ...s, [c.id]: "Nurse asked to review prep" }));
      useDemo.getState().addTask({ toCohort: "nurse", patientId, text: `Endoscopy ${c.time}: ${c.name} reports incomplete bowel prep for ${c.procedure.toLowerCase()}. Please review on arrival and tell the doctor` });
      toast({ kind: "task", title: "Sent to the nursing team", body: `Prep review on arrival for ${c.name}.` });
    } else {
      setState((s) => ({ ...s, [c.id]: "Front desk asked to call" }));
      useDemo.getState().addTask({ toCohort: "frontdesk", patientId, text: `Endoscopy tomorrow ${c.time}: ${c.name} has not opened the prep instructions (${c.language}). Please call today` });
      toast({ kind: "task", title: "Sent to the front desk", body: `Call requested for ${c.name}, in ${c.language}.` });
    }
  };
  return (
    <div data-testid="endo-list">
      <SubHead title="Endoscopy list with prep check-in" hint="Instructions and timed reminders go out on WhatsApp in the patient's language. The patient's own check-in reply sets the status; nobody is marked ready without one." />
      <div className="space-y-4">
        {(["Today", "Tomorrow"] as const).map((day) => {
          const rows = cases.filter((c) => c.day === day);
          return (
            <div key={day}>
              <p className="mb-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                {day} · {rows.length} procedures
              </p>
              <RowList>
                {rows.map((c) => {
                  const m = prepMeta[c.prep];
                  const p = c.patientId ? findPatient(c.patientId) : undefined;
                  const done = state[c.id];
                  const open = needsAction(c.prep) && !done;
                  return (
                    <Row
                      key={c.id}
                      data-testid="endo-row"
                      data-prep={c.prep}
                      tone={open ? (c.prep === "no-reply" ? "danger" : "warning") : undefined}
                      title={
                        <>
                          <span className="tabular w-16 shrink-0 text-xs font-medium text-muted-foreground">{c.time}</span>
                          {p ? <PatientName patient={p} className="text-[13px]" /> : c.name}
                          <span className="font-normal text-muted-foreground">{c.procedure}</span>
                          <StatusPill tone={m.tone} icon={m.icon}>
                            {m.label}
                          </StatusPill>
                        </>
                      }
                      meta={
                        <span className="flex items-start gap-1.5 md:pl-[4.5rem]">
                          <MessageCircle aria-hidden className="mt-0.5 size-3 shrink-0" />
                          <span>
                            {c.checkin} <span className="text-muted-foreground/80">({c.language})</span>
                          </span>
                        </span>
                      }
                      right={
                        done ? (
                          <StatusPill tone="info">{done}</StatusPill>
                        ) : c.prep === "partial" ? (
                          <Button size="sm" variant="outline" onClick={() => act(c)} data-testid="endo-act">
                            Ask nurse to review prep
                          </Button>
                        ) : c.prep === "no-reply" ? (
                          <Button size="sm" variant="outline" onClick={() => act(c)} data-testid="endo-act">
                            <PhoneCall /> Ask front desk to call
                          </Button>
                        ) : null
                      }
                    />
                  );
                })}
              </RowList>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Scope reprocessing log with scan-to-patient trace                                           */
/* ------------------------------------------------------------------------------------------ */

const scopeMeta: Record<ScopeLog["status"], { label: string; tone: Tone }> = {
  complete: { label: "Reprocessing complete", tone: "success" },
  incomplete: { label: "Record incomplete", tone: "warning" },
  reprocess: { label: "Reprocess before use", tone: "danger" },
};

function Scopes({ scopes, citation }: { scopes: ScopeLog[]; citation: Citation }) {
  const [state, setState] = useShared<Record<string, string>>("doctor:gastro:scopes", {});
  const [open, setOpen] = useState<string | null>(scopes[0]?.id ?? null);
  const act = (s: ScopeLog) => {
    const tech = s.steps.find((x) => x.label === "Technician")?.value ?? "the technician";
    const note = s.status === "incomplete" ? `${tech} asked to enter the missing step; scope held` : "Sent for reprocessing; scope held";
    setState((x) => ({ ...x, [s.id]: note }));
    useDemo.getState().addAudit({ action: "sent", targetId: s.id, target: `Scope ${s.scope} (${s.serial})`, sources: [citation.title], note });
    useGame.getState().award("careAction", "Held a scope until its reprocessing record was complete", { refId: `scope:${s.id}`, once: true });
    toast({ kind: "info", title: `Scope ${s.scope} held`, body: `${note}. It will not show as available until the record is complete.` });
  };
  return (
    <div data-testid="scope-log">
      <SubHead title="Scope reprocessing log" hint="Each scope is scanned to the patient before use and through every cleaning step afterwards, so any scope can be traced to every patient it was used on.">
        <SourceChips citations={[citation]} label="Standard" />
      </SubHead>
      <div className="space-y-2.5">
        {scopes.map((s) => {
          const m = scopeMeta[s.status];
          const held = state[s.id];
          const expanded = open === s.id;
          return (
            <Box key={s.id} data-testid="scope-row" data-status={s.status} className={cn("overflow-hidden", s.status !== "complete" && !held && "border-warning/50")}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3.5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-[13px] font-medium">
                    {s.type} {s.scope}
                    <span className="tabular rounded border border-border bg-card px-1.5 py-px font-mono text-[10.5px] font-normal text-muted-foreground">{s.serial}</span>
                    <StatusPill tone={m.tone}>{m.label}</StatusPill>
                    {held && <StatusPill tone="info">Held</StatusPill>}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                    Last used: {s.lastUse}
                    {s.statusNote && <span className="text-foreground/80"> · {held ?? s.statusNote}</span>}
                  </p>
                </div>
                {s.status !== "complete" && !held && (
                  <Button size="sm" variant="outline" onClick={() => act(s)} data-testid="scope-act">
                    {s.status === "incomplete" ? (
                      <>
                        <BellRing /> Ask technician to complete
                      </>
                    ) : (
                      <>
                        <RotateCcw /> Send for reprocessing
                      </>
                    )}
                  </Button>
                )}
                <Button size="sm" variant="ghost" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : s.id)} data-testid="scope-trace">
                  <ScanBarcode /> Trace patients ({s.trace.length})
                  <ChevronDown className={cn("transition-transform", expanded && "rotate-180")} />
                </Button>
              </div>
              <ol className="grid grid-cols-2 gap-px border-t border-border/70 bg-border/70 sm:grid-cols-3 xl:grid-cols-6">
                {s.steps.map((st) => (
                  <li key={st.label} className={cn("bg-card px-3 py-2", !st.value && "bg-warning-soft")}>
                    <p className="text-[10.5px] text-muted-foreground">{st.label}</p>
                    <p className={cn("flex items-center gap-1 text-xs font-medium", !st.value && "text-warning")}>
                      {st.value ? <CircleCheck aria-hidden className="size-3 text-success" /> : <CircleDashed aria-hidden className="size-3" />}
                      <span className="tabular">{st.value ?? "Not entered"}</span>
                    </p>
                  </li>
                ))}
              </ol>
              {expanded && (
                <div className="border-t border-border/70 bg-card px-3.5 py-3">
                  <p className="mb-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Patients this scope was scanned to</p>
                  <ul className="space-y-1.5">
                    {s.trace.map((t) => (
                      <li key={t.uhid} className="flex flex-wrap items-baseline gap-x-3 text-[13px]">
                        <span className="font-medium">{t.name}</span>
                        <span className="tabular text-[11px] text-muted-foreground">{t.uhid}</span>
                        <span className="text-xs text-muted-foreground">
                          {t.procedure} · {t.when}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Box>
          );
        })}
      </div>
    </div>
  );
}
