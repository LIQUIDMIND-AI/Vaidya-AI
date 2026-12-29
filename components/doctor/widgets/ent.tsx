"use client";

// SPEC-06: ENT widget. ENT OPD scribe template, audiogram report draft, implant case document
// checklist.

import Link from "next/link";
import { CircleAlert, CircleCheck, Clock, Mic, Send, type LucideIcon } from "lucide-react";
import { SourceChips } from "@/components/ai/citations";
import { DeviceOutputTag, Illustrative, Ring, StatusPill, type Tone } from "@/components/kit";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { ChecklistDoc } from "@/data/specialties";
import { doctorApi, findPatient } from "@/lib/adapters/doctor";
import { useQuery } from "@/lib/adapters/hooks";
import { useDemo, useShared } from "@/lib/store/demo";
import { cn } from "@/lib/utils";
import { Loading, PatientName } from "../shared";
import { Box, Row, RowList, SubHead, WidgetFrame } from "./kit";
import { ReportDraft } from "./report";

type Data = Awaited<ReturnType<typeof doctorApi.ent>>;

export function EntWidget() {
  const data = useQuery("doctor:ent", () => doctorApi.ent());
  const [asked] = useShared<Record<string, boolean>>("doctor:ent:docs", {});
  const drafts = useDemo((s) => s.drafts);
  if (!data) return <Loading className="mb-6" />;
  const docsOpen = data.implantCase.docs.filter((d) => d.state !== "attached" && !asked[d.id]).length;
  const reportOpen = ["approved", "edited"].includes(drafts[data.audiogram.draftId]?.status ?? "") ? 0 : 1;
  return (
    <WidgetFrame
      id="ent"
      title="ENT desk"
      subtitle="A note template that follows the ENT examination, hearing test reports laid out from the audiometer, and the paperwork for implant cases."
      icon="Ear"
      tabs={[
        { id: "template", label: "OPD scribe template", icon: "NotebookPen" },
        { id: "audiogram", label: "Audiogram report", icon: "AudioLines", count: reportOpen },
        { id: "implant", label: "Implant case documents", icon: "ListChecks", count: docsOpen, tone: "warning" },
      ]}
    >
      {(tab) => (tab === "template" ? <Template template={data.template} /> : tab === "audiogram" ? <Audiogram a={data.audiogram} /> : <ImplantCase c={data.implantCase} />)}
    </WidgetFrame>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* ENT OPD scribe template                                                                     */
/* ------------------------------------------------------------------------------------------ */

function Template({ template }: { template: Data["template"] }) {
  const [on, setOn] = useShared<Record<string, boolean>>("doctor:ent:template", {});
  const isOn = (id: string, seed: boolean) => on[id] ?? seed;
  const active = template.sections.filter((s) => isOn(s.id, s.on)).length;
  const toggle = (id: string, label: string, next: boolean) => {
    setOn((x) => ({ ...x, [id]: next }));
    useDemo.getState().addAudit({ action: "edited", targetId: `ent-template:${id}`, target: "ENT OPD scribe template", note: `${label}: ${next ? "added to" : "removed from"} the note` });
  };
  return (
    <div data-testid="ent-template">
      <SubHead title="ENT OPD scribe template" hint="The ambient scribe sorts what it hears under these headings, with right and left ear side by side. Switch a section off if you do not use it; the change applies to your next consult.">
        <StatusPill tone="brand">
          {active} of {template.sections.length} sections in use
        </StatusPill>
      </SubHead>
      <div className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
        {template.sections.map((s) => {
          const checked = isOn(s.id, s.on);
          return (
            <Box key={s.id} className={cn("p-3.5 transition-opacity", !checked && "opacity-60")} data-testid="template-section" data-on={checked ? "yes" : "no"}>
              <div className="flex items-start justify-between gap-3">
                <p className="text-[13px] leading-snug font-semibold">{s.label}</p>
                <Switch checked={checked} onCheckedChange={(v) => toggle(s.id, s.label, v)} aria-label={`Use section: ${s.label}`} />
              </div>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {s.fields.map((f) => (
                  <li key={f} className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-foreground/80">
                    {f}
                  </li>
                ))}
              </ul>
            </Box>
          );
        })}
      </div>
      <Box className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold">Try it with {template.name}</p>
          <p className="text-xs text-muted-foreground">Reduced hearing in the left ear. The consult is in English and Hindi; the note comes out with each ear under its own line.</p>
        </div>
        <Button asChild size="lg">
          <Link href={`/doctor/patient/${template.patientId}`}>
            <Mic /> Open brief and start consult
          </Link>
        </Button>
      </Box>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Audiogram report draft                                                                      */
/* ------------------------------------------------------------------------------------------ */

function Audiogram({ a }: { a: Data["audiogram"] }) {
  return (
    <div>
      <SubHead title="Audiogram report draft" hint="Thresholds are copied from the audiometer export. Vaidya lays out the report and leaves the impression for the doctor." />
      <ReportDraft draftId={a.draftId} title={`Audiogram report · ${a.name}`} subtitle={a.meta} patientId={a.patientId} timelineText="Audiogram report signed" recordSources={["Audiometer export", "Tympanometer export", "Audiologist's test note"]}>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Air conduction thresholds from the audiometer</p>
          <DeviceOutputTag />
          <Illustrative />
        </div>
        <div className="grid items-center gap-5 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
          <AudiogramChart freqs={a.freqs} right={a.right} left={a.left} />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[22rem] text-[13px]">
              <thead>
                <tr className="text-left text-[11px] text-muted-foreground">
                  <th className="py-1 font-medium">Frequency (Hz)</th>
                  {a.freqs.map((f) => (
                    <th key={f} className="py-1 text-right font-medium">
                      {f}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="tabular divide-y divide-border/60">
                <tr>
                  <td className="py-1.5">
                    <span className="mr-1.5 font-semibold text-danger">O</span>Right ear (dB HL)
                  </td>
                  {a.right.map((v, i) => (
                    <td key={i} className="py-1.5 text-right font-medium">
                      {v}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-1.5">
                    <span className="mr-1.5 font-semibold text-info">X</span>Left ear (dB HL)
                  </td>
                  {a.left.map((v, i) => (
                    <td key={i} className="py-1.5 text-right font-medium">
                      {v}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">Lower on the chart means a louder sound was needed. The chart is a picture of the device values only.</p>
          </div>
        </div>
      </ReportDraft>
    </div>
  );
}

/** Standard audiogram layout: frequency across, hearing level downwards. Right = O, left = X. */
function AudiogramChart({ freqs, right, left }: { freqs: string[]; right: number[]; left: number[] }) {
  const W = 320;
  const H = 190;
  const pad = { l: 34, r: 12, t: 22, b: 12 };
  const maxDb = 80;
  const x = (i: number) => pad.l + (i / (freqs.length - 1)) * (W - pad.l - pad.r);
  const y = (db: number) => pad.t + (db / maxDb) * (H - pad.t - pad.b);
  const path = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Audiogram. Right ear thresholds ${right.join(", ")} dB. Left ear thresholds ${left.join(", ")} dB.`} className="w-full rounded-lg border border-border/80 bg-card">
      {[0, 20, 40, 60, 80].map((db) => (
        <g key={db}>
          <line x1={pad.l} x2={W - pad.r} y1={y(db)} y2={y(db)} className="stroke-border" strokeWidth={1} />
          <text x={pad.l - 6} y={y(db) + 3} textAnchor="end" className="fill-muted-foreground text-[9px]">
            {db}
          </text>
        </g>
      ))}
      {freqs.map((f, i) => (
        <g key={f}>
          <line x1={x(i)} x2={x(i)} y1={pad.t} y2={H - pad.b} className="stroke-border/60" strokeWidth={1} />
          <text x={x(i)} y={pad.t - 8} textAnchor="middle" className="fill-muted-foreground text-[9px]">
            {f}
          </text>
        </g>
      ))}
      <g className="text-danger">
        <path d={path(right)} fill="none" stroke="currentColor" strokeWidth={1.5} />
        {right.map((v, i) => (
          <circle key={i} cx={x(i)} cy={y(v)} r={4} className="fill-card" stroke="currentColor" strokeWidth={1.5} />
        ))}
      </g>
      <g className="text-info">
        <path d={path(left)} fill="none" stroke="currentColor" strokeWidth={1.5} strokeDasharray="4 3" />
        {left.map((v, i) => (
          <path key={i} d={`M${x(i) - 4},${y(v) - 4} L${x(i) + 4},${y(v) + 4} M${x(i) + 4},${y(v) - 4} L${x(i) - 4},${y(v) + 4}`} stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" />
        ))}
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Implant case document checklist                                                             */
/* ------------------------------------------------------------------------------------------ */

const docMeta: Record<ChecklistDoc["state"], { label: string; tone: Tone; icon: LucideIcon }> = {
  attached: { label: "Attached", tone: "success", icon: CircleCheck },
  missing: { label: "Missing", tone: "danger", icon: CircleAlert },
  expiring: { label: "Expiring soon", tone: "warning", icon: Clock },
};

const askLabel: Record<NonNullable<ChecklistDoc["ask"]>, string> = { frontdesk: "front desk", caseworker: "case worker", diagnostics: "diagnostics" };

function ImplantCase({ c }: { c: Data["implantCase"] }) {
  const [asked, setAsked] = useShared<Record<string, boolean>>("doctor:ent:docs", {});
  const p = findPatient(c.patientId);
  const attached = c.docs.filter((d) => d.state === "attached").length;
  const ask = (d: ChecklistDoc) => {
    setAsked((a) => ({ ...a, [d.id]: true }));
    if (d.ask) {
      useDemo.getState().addTask({ toCohort: d.ask, text: `Cochlear implant file for ${c.name}: “${d.label}” is missing (${d.note.toLowerCase()}). Please collect and scan it` });
      toast({ kind: "task", title: `Sent to the ${askLabel[d.ask]}`, body: `${d.label} · ${c.name}.` });
    } else {
      useDemo.getState().addTask({ toCohort: "stores", text: `Cochlear implant for ${c.name}: the vendor quotation runs out soon (${d.note.toLowerCase()}). Please ask the vendor for a fresh one` });
      toast({ kind: "task", title: "Sent to stores", body: `Fresh quotation requested for ${c.name}.` });
    }
  };
  return (
    <div data-testid="implant-checklist">
      <SubHead
        title={
          <>
            Document checklist · {p ? <PatientName patient={p} className="text-[13px]" /> : c.name}
          </>
        }
        hint={`${c.meta}. The scheme asks for every document below before it approves the implant. Missing items go to the team that can get them.`}
      >
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          <Ring value={(attached / c.docs.length) * 100} size={36} stroke={3.5} tone={attached === c.docs.length ? "success" : "warning"} label={`${attached} of ${c.docs.length} documents attached`}>
            {attached}/{c.docs.length}
          </Ring>
          attached
        </span>
        <SourceChips citations={[c.citation]} label="Rule" />
      </SubHead>
      <RowList>
        {c.docs.map((d) => {
          const m = docMeta[d.state];
          const done = asked[d.id];
          return (
            <Row
              key={d.id}
              data-testid="checklist-doc"
              data-state={d.state}
              tone={d.state === "attached" || done ? undefined : d.state === "missing" ? "danger" : "warning"}
              title={
                <>
                  <m.icon aria-hidden className={cn("size-4 shrink-0", d.state === "attached" ? "text-success" : d.state === "missing" ? "text-danger" : "text-warning")} />
                  <span className={cn(d.state === "attached" && "font-normal")}>{d.label}</span>
                </>
              }
              meta={<span className="pl-6">{d.note}</span>}
              right={
                d.state === "attached" ? (
                  <StatusPill tone="success" icon={null}>
                    Attached
                  </StatusPill>
                ) : done ? (
                  <StatusPill tone="info">Requested</StatusPill>
                ) : (
                  <>
                    <StatusPill tone={m.tone} icon={null}>
                      {m.label}
                    </StatusPill>
                    <Button size="sm" variant="outline" onClick={() => ask(d)} data-testid="checklist-ask">
                      <Send /> {d.ask ? `Ask ${askLabel[d.ask]}` : "Ask stores to renew"}
                    </Button>
                  </>
                )
              }
            />
          );
        })}
      </RowList>
    </div>
  );
}
