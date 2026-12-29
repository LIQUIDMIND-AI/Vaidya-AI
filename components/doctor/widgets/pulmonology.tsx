"use client";

// SPEC-03: Pulmonology widget. TB notification queue with pre-filled forms, PFT report drafts,
// inhaler adherence list.

import { useState } from "react";
import { ChevronDown, CircleCheck, Send, Video } from "lucide-react";
import { DeviceOutputTag, Illustrative, Meter, StatusPill } from "@/components/kit";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import type { InhalerRow, PftReport, TbCase } from "@/data/specialties";
import { doctorApi, findPatient, isShared } from "@/lib/adapters/doctor";
import { useQuery } from "@/lib/adapters/hooks";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";
import { Loading, PatientName } from "../shared";
import { Box, Row, RowList, SubHead, WidgetFrame } from "./kit";
import { ReportDraft, ReportTabs } from "./report";

export function PulmonologyWidget() {
  const data = useQuery("doctor:pulmonology", () => doctorApi.pulmonology());
  const [sent] = useShared<Record<string, string>>("doctor:pulm:tb", {});
  const drafts = useDemo((s) => s.drafts);
  if (!data) return <Loading className="mb-6" />;
  const pending = data.tb.filter((c) => !sent[c.id]).length;
  const pftOpen = data.pft.filter((r) => !["approved", "edited"].includes(drafts[r.draftId]?.status ?? "")).length;
  return (
    <WidgetFrame
      id="pulmonology"
      title="Pulmonology desk"
      subtitle="TB notifications filled from the record, lung function reports drafted from the spirometer export, and inhaler follow-up by WhatsApp."
      icon="Wind"
      tabs={[
        { id: "tb", label: "TB notifications", icon: "Send", count: pending, tone: "warning" },
        { id: "pft", label: "PFT reports", icon: "FileText", count: pftOpen },
        { id: "inhaler", label: "Inhaler adherence", icon: "Wind", count: data.inhalers.filter((i) => i.adherence < 65).length, tone: "warning" },
      ]}
    >
      {(tab) => (tab === "tb" ? <TbQueue cases={data.tb} /> : tab === "pft" ? <Pft reports={data.pft} /> : <Inhalers rows={data.inhalers} />)}
    </WidgetFrame>
  );
}

function TbQueue({ cases }: { cases: TbCase[] }) {
  const [sent, setSent] = useShared<Record<string, string>>("doctor:pulm:tb", {});
  const [open, setOpen] = useState<string | null>(cases[0]?.id ?? null);
  const [busy, setBusy] = useState<string | null>(null);
  const submit = (c: TbCase) => {
    setBusy(c.id);
    setTimeout(() => {
      const ref = `NK-${29}-${String(48213000 + c.name.length * 7919).slice(-7)}`;
      setSent((s) => ({ ...s, [c.id]: ref }));
      setBusy(null);
      useDemo.getState().addAudit({ action: "sent", targetId: c.id, target: `TB notification · ${c.name}`, sources: ["Registration", "Case sheet", "Lab results"], note: `Submitted to the national TB notification system (simulated). Reference ${ref}` });
      if (c.patientId && isShared(c.patientId)) useDemo.getState().addTimeline(c.patientId, `TB case notified to the national system (reference ${ref})`);
      useGame.getState().award("careAction", "Notified a TB case with a complete form", { refId: `tb:${c.id}`, once: true });
    }, 1100);
  };
  return (
    <div>
      <SubHead
        title="Cases to notify"
        hint="Every TB case must be notified to the national TB notification system (Ni-kshay). Vaidya fills the form from the record; you check it and submit. Submission is simulated in the prototype."
      >
        <StatusPill tone="neutral" icon={null}>
          Team mission: every case notified within 24 hours
        </StatusPill>
      </SubHead>
      <div className="space-y-2.5">
        {cases.map((c) => {
          const ref = sent[c.id];
          const p = c.patientId ? findPatient(c.patientId) : undefined;
          const overdue = c.diagnosedHoursAgo > 24;
          const missing = c.fields.filter((f) => f.missing).length;
          const expanded = open === c.id;
          return (
            <Box key={c.id} data-testid="tb-case" data-sent={ref ? "yes" : "no"} className={cn("overflow-hidden", !ref && overdue && "border-warning/50")}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3.5 py-3">
                <button type="button" aria-expanded={expanded} aria-label={`${expanded ? "Hide" : "Show"} form for ${c.name}`} onClick={() => setOpen(expanded ? null : c.id)} className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted">
                  <ChevronDown aria-hidden className={cn("size-4 transition-transform", expanded && "rotate-180")} />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-[13px] font-medium">
                    {p ? <PatientName patient={p} className="text-[13px]" /> : c.name}
                    <span className="font-normal text-muted-foreground">{c.meta}</span>
                    {ref ? (
                      <StatusPill tone="success">Notified · {ref}</StatusPill>
                    ) : (
                      <StatusPill tone={overdue ? "danger" : c.diagnosedHoursAgo > 12 ? "warning" : "info"}>{overdue ? `Overdue: diagnosed ${c.diagnosedHoursAgo} h ago` : `Diagnosed ${c.diagnosedHoursAgo} h ago · ${24 - c.diagnosedHoursAgo} h left`}</StatusPill>
                    )}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-muted-foreground">{c.basis}</p>
                </div>
                {!ref && (
                  <Button size="lg" disabled={busy === c.id} onClick={() => submit(c)} data-testid="tb-submit">
                    <Send /> {busy === c.id ? "Submitting…" : "Submit notification"}
                  </Button>
                )}
              </div>
              {expanded && (
                <div className="border-t border-border/70 bg-card px-3.5 py-3">
                  <p className="mb-2 flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    Notification form, pre-filled
                    <span className="font-normal tracking-normal normal-case">
                      {c.fields.length - missing} of {c.fields.length} fields filled from the record{missing ? " · 1 optional field can be added later" : ""}
                    </span>
                  </p>
                  <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2 xl:grid-cols-3">
                    {c.fields.map((f) => (
                      <div key={f.label} className="min-w-0 border-b border-border/50 pb-1.5">
                        <dt className="text-[11px] text-muted-foreground">{f.label}</dt>
                        <dd className={cn("text-[13px]", f.missing ? "text-warning" : "text-foreground")}>{f.value}</dd>
                        <dd className="text-[10.5px] text-muted-foreground">Source: {f.source}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </Box>
          );
        })}
      </div>
    </div>
  );
}

function Pft({ reports }: { reports: PftReport[] }) {
  const [id, setId] = useState(reports[0].draftId);
  const r = reports.find((x) => x.draftId === id) ?? reports[0];
  return (
    <div>
      <SubHead title="Lung function report drafts" hint="The numbers come from the spirometer's export. Vaidya lays out the report; the impression is always left for the doctor." />
      <ReportTabs items={reports} value={id} onChange={setId} meta={(x) => x.meta} />
      <ReportDraft draftId={r.draftId} title={`Spirometry report · ${r.name}`} subtitle={r.meta} patientId={r.patientId} timelineText="Spirometry report signed" recordSources={["Spirometer export", "Case sheet", "Nursing note (inhaler technique)"]}>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Values from the spirometer</p>
          <DeviceOutputTag />
          <Illustrative />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[24rem] text-[13px]">
            <thead>
              <tr className="text-left text-[11px] text-muted-foreground">
                <th className="py-1 font-medium">Measure</th>
                <th className="py-1 text-right font-medium">Before</th>
                <th className="py-1 text-right font-medium">% predicted</th>
                <th className="py-1 text-right font-medium">After bronchodilator</th>
              </tr>
            </thead>
            <tbody className="tabular divide-y divide-border/60">
              {r.device.map((d) => (
                <tr key={d.measure}>
                  <td className="py-1.5">{d.measure}</td>
                  <td className="py-1.5 text-right font-medium">{d.pre}</td>
                  <td className="py-1.5 text-right text-muted-foreground">{d.predicted}</td>
                  <td className="py-1.5 text-right font-medium">{d.post}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ReportDraft>
    </div>
  );
}

function Inhalers({ rows }: { rows: InhalerRow[] }) {
  const [sent, setSent] = useShared<Record<string, boolean>>("doctor:pulm:video", {});
  const send = (r: InhalerRow) => {
    setSent((s) => ({ ...s, [r.id]: true }));
    useDemo.getState().addAudit({ action: "sent", targetId: r.id, target: `Inhaler technique video · ${r.name}`, note: `Sent on WhatsApp in ${r.language}` });
    toast({ kind: "info", title: "Technique video sent", body: `${r.name} · WhatsApp, in ${r.language}, with daily reminders.` });
  };
  return (
    <div>
      <SubHead
        title={
          <>
            Inhaler adherence, last 30 days <Illustrative />
          </>
        }
        hint="From doses the patient confirms on WhatsApp reminders. Technique is scored by the nurse against the 7-step checklist."
      />
      <RowList>
        {[...rows].sort((a, b) => a.adherence - b.adherence).map((r) => {
          const p = r.patientId ? findPatient(r.patientId) : undefined;
          const low = r.adherence < 65;
          const done = r.videoSent || sent[r.id];
          return (
            <Row
              key={r.id}
              data-testid="inhaler-row"
              tone={low && !done ? "warning" : undefined}
              title={
                <>
                  {p ? <PatientName patient={p} className="text-[13px]" /> : r.name}
                  {low && <StatusPill tone="warning">Low adherence</StatusPill>}
                </>
              }
              meta={
                <>
                  {r.inhaler} · technique: {r.technique} · {r.language}
                  {r.note && <span className="mt-0.5 block text-foreground/80">{r.note}</span>}
                </>
              }
              right={
                <>
                  <span className="flex w-36 items-center gap-2">
                    <Meter value={r.adherence} tone={low ? "warning" : r.adherence >= 85 ? "success" : "brand"} label={`Adherence ${r.adherence}%`} />
                    <span className="tabular w-9 text-right text-[13px] font-medium">{r.adherence}%</span>
                  </span>
                  {done ? (
                    <StatusPill tone="success" icon={CircleCheck}>
                      Video sent
                    </StatusPill>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => send(r)} data-testid="inhaler-send">
                      <Video /> Send technique video
                    </Button>
                  )}
                </>
              }
            />
          );
        })}
      </RowList>
    </div>
  );
}
