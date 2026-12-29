"use client";

// ICU-01 (detail), ICU-02: bed detail sheet with 24-hour trend charts, lines and tubes,
// pending items, the one-click round summary and a family update draft.

import { useState } from "react";
import { FileText, Languages, MessageSquareText, TriangleAlert } from "lucide-react";
import { Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AIDraftCard } from "@/components/ai/ai-draft-card";
import { Illustrative, StatusPill } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { IcuBed, IcuFlag } from "@/lib/adapters/icu";
import { useShared } from "@/lib/store/demo";
import { lineDue } from "./bed-grid";

const LANG: Record<IcuBed["familyLanguage"], string> = { en: "English", kn: "Kannada", hi: "Hindi", ta: "Tamil" };

function hourLabel(i: number) {
  const d = new Date(Date.now() - (23 - i) * 3_600_000);
  const h = d.getHours();
  return `${h % 12 || 12} ${h >= 12 ? "pm" : "am"}`;
}

type Row = { t: string; hr: number; sbp: number; dbp: number; spo2: number };

function Tip({ active, payload, label, unit }: { active?: boolean; payload?: { name?: string; value?: number | string; color?: string }[]; label?: string; unit: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-2.5 py-1.5 text-xs shadow-md">
      <p className="text-[10.5px] text-muted-foreground">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="tabular flex items-center gap-1.5 font-medium text-foreground">
          <span className="size-1.5 rounded-full" style={{ background: p.color }} />
          {p.name} {p.value} {unit}
        </p>
      ))}
    </div>
  );
}

function Trend({ title, now, unit, children }: { title: string; now: string; unit: string; children: React.ReactElement }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-xs font-medium text-muted-foreground">{title}</h3>
        <p className="tabular text-base leading-none font-semibold">
          {now} <span className="text-[11px] font-normal text-muted-foreground">{unit}</span>
        </p>
      </div>
      <div className="mt-2 h-28">
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

const axis = { tick: { fontSize: 10, fill: "var(--muted-foreground)" }, tickLine: false, axisLine: false } as const;
const margin = { top: 6, right: 6, bottom: 0, left: -22 };

function Charts({ bed }: { bed: IcuBed }) {
  const rows: Row[] = bed.hr.map((hr, i) => ({ t: hourLabel(i), hr, sbp: bed.sbp[i], dbp: bed.dbp[i], spo2: bed.spo2[i] }));
  const n = rows.length - 1;
  const pad = (a: number[], by: number): [number, number] => [Math.floor((Math.min(...a) - by) / 5) * 5, Math.ceil((Math.max(...a) + by) / 5) * 5];
  return (
    <div className="grid gap-3 sm:grid-cols-3" data-testid="icu-trends">
      <Trend title="Heart rate" now={String(rows[n].hr)} unit="/min">
        <AreaChart data={rows} margin={margin}>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="2 4" />
          <XAxis dataKey="t" {...axis} interval={7} />
          <YAxis {...axis} domain={pad(bed.hr, 4)} width={48} tickCount={4} />
          <Tooltip content={<Tip unit="/min" />} cursor={{ stroke: "var(--border)" }} />
          <Area type="monotone" dataKey="hr" name="Heart rate" stroke="var(--chart-1)" strokeWidth={2} fill="var(--chart-1)" fillOpacity={0.08} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }} isAnimationActive={false} />
        </AreaChart>
      </Trend>
      <Trend title="Blood pressure" now={`${rows[n].sbp}/${rows[n].dbp}`} unit="mmHg">
        <LineChart data={rows} margin={margin}>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="2 4" />
          <XAxis dataKey="t" {...axis} interval={7} />
          <YAxis {...axis} domain={pad([...bed.sbp, ...bed.dbp], 4)} width={48} tickCount={4} />
          <Tooltip content={<Tip unit="mmHg" />} cursor={{ stroke: "var(--border)" }} />
          <Line type="monotone" dataKey="sbp" name="Systolic" stroke="var(--chart-1)" strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }} isAnimationActive={false} />
          <Line type="monotone" dataKey="dbp" name="Diastolic" stroke="var(--chart-3)" strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }} isAnimationActive={false} />
        </LineChart>
      </Trend>
      <Trend title="SpO2" now={String(rows[n].spo2)} unit="%">
        <AreaChart data={rows} margin={margin}>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="2 4" />
          <XAxis dataKey="t" {...axis} interval={7} />
          <YAxis {...axis} domain={[Math.min(88, Math.min(...bed.spo2) - 1), 100]} width={48} tickCount={4} />
          <Tooltip content={<Tip unit="%" />} cursor={{ stroke: "var(--border)" }} />
          <Area type="monotone" dataKey="spo2" name="SpO2" stroke="var(--chart-1)" strokeWidth={2} fill="var(--chart-1)" fillOpacity={0.08} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }} isAnimationActive={false} />
        </AreaChart>
      </Trend>
    </div>
  );
}

export function BedSheet({ bed, flag, flagOpen, onClose }: { bed: IcuBed | null; flag?: IcuFlag; flagOpen: boolean; onClose: () => void }) {
  return (
    <Sheet open={!!bed} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full gap-0 overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-3xl" data-testid="icu-bed-sheet">
        {bed && <Body key={bed.bed} bed={bed} flag={flag} flagOpen={flagOpen} />}
      </SheetContent>
    </Sheet>
  );
}

function Body({ bed, flag, flagOpen }: { bed: IcuBed; flag?: IcuFlag; flagOpen: boolean }) {
  const [drafted, setDrafted] = useShared(`icu:summaryDrafted:${bed.bed}`, false);
  const [family, setFamily] = useState(false);
  return (
    <>
      <SheetHeader className="border-b border-border px-5 py-4 pr-12">
        <div className="flex flex-wrap items-center gap-2">
          <span className="tabular rounded-md bg-brand-soft px-1.5 py-0.5 text-[11px] font-semibold text-brand-strong">{bed.bed}</span>
          <span className="text-xs text-muted-foreground">
            {bed.unit} day {bed.icuDay} · {bed.doctor}
          </span>
          {flag && flagOpen && (
            <StatusPill tone="warning" icon={TriangleAlert}>
              Review suggested
            </StatusPill>
          )}
        </div>
        <SheetTitle className="mt-1 text-lg font-semibold">
          {bed.patientId ? <PatientLink id={bed.patientId} name={bed.name} /> : bed.name}
          <span className="ml-2 text-sm font-normal text-muted-foreground">
            {bed.age} {bed.sex}
          </span>
        </SheetTitle>
        <SheetDescription className="text-[13px] leading-relaxed">
          {bed.diagnosis} · {bed.support}
        </SheetDescription>
      </SheetHeader>

      <div className="space-y-5 px-5 py-5">
        {flag && flagOpen && (
          <div className="rounded-xl border border-warning/40 bg-warning-soft px-4 py-3">
            <p className="text-[11px] font-medium tracking-wide text-warning uppercase">Open flag · review suggested</p>
            <p className="mt-1 text-[13px] leading-snug font-medium">{flag.reason}</p>
            <p className="mt-1 text-xs text-muted-foreground">Acknowledge or dismiss it from the flags list on the ICU home screen.</p>
          </div>
        )}

        <section>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Last 24 hours</h3>
            <span className="flex items-center gap-2 text-[11px] text-muted-foreground">
              Hourly from the bedside monitor <Illustrative />
            </span>
          </div>
          <Charts bed={bed} />
          <p className="mt-2 flex items-center gap-3 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-3 rounded-full" style={{ background: "var(--chart-1)" }} /> Systolic
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-3 rounded-full" style={{ background: "var(--chart-3)" }} /> Diastolic
            </span>
          </p>
        </section>

        <div className="grid gap-4 sm:grid-cols-2">
          <section className="rounded-xl border border-border bg-card p-4">
            <h3 className="text-sm font-semibold">Lines and tubes</h3>
            <ul className="mt-2 divide-y divide-border/70">
              {bed.lines.map((l) => (
                <li key={l.name} className="flex items-center justify-between gap-3 py-2 text-[13px]">
                  <span>{l.name}</span>
                  <span className="flex items-center gap-2">
                    {lineDue(l) && <StatusPill tone="warning">Review need today</StatusPill>}
                    <span className="tabular font-semibold">day {l.day}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-xl border border-border bg-card p-4">
            <h3 className="text-sm font-semibold">Pending</h3>
            <ul className="mt-2 divide-y divide-border/70">
              {bed.pending.map((p) => (
                <li key={p} className="py-2 text-[13px]">
                  {p}
                </li>
              ))}
            </ul>
            <h3 className="mt-3 text-sm font-semibold">Events, last 24 h</h3>
            <ul className="mt-1.5 space-y-1.5 text-[13px] leading-snug text-foreground/85">
              {bed.events.map((e) => (
                <li key={e} className="flex gap-2">
                  <span className="mt-[7px] size-1 shrink-0 rounded-full bg-muted-foreground" />
                  {e}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section data-testid="icu-summary">
          {drafted ? (
            <AIDraftCard
              request={{ kind: "summary", draftId: `icu-summary-${bed.bed}` }}
              title={`ICU round summary · ${bed.name}`}
              subtitle={`Bed ${bed.bed} · for the ${new Date().getHours() < 13 ? "morning" : "evening"} round`}
              recordSources={["Monitor feed (24 h)", "ICU nursing chart", "Lab orders"]}
              sectionSources={{ "24-hour trends": "Monitor feed", Events: "ICU nursing chart", "Lines and tubes": "Device log", "Pending items": "Lab and radiology orders" }}
              timelineText="ICU round summary reviewed and signed"
              trackEvents={["icu.summary"]}
              approveLabel="Sign summary"
            />
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-border bg-surface px-4 py-4">
              <div className="min-w-0">
                <p className="text-sm font-medium">Round summary</p>
                <p className="mt-0.5 text-xs text-muted-foreground">24-hour trends, events, lines and tubes days and pending items, drafted for you to check and sign.</p>
              </div>
              <Button size="lg" onClick={() => setDrafted(true)} data-testid="draft-summary">
                <FileText /> Draft round summary
              </Button>
            </div>
          )}
        </section>

        {bed.bed === "C2" && (
          <section>
            {family ? (
              <AIDraftCard
                request={{ kind: "message", draftId: "icu-family-C2" }}
                title={`Family update · ${bed.name}`}
                subtitle="In the family's language, with the English alongside for your check"
                recordSources={["ICU nursing chart", "Doctor's round note"]}
                sectionLang={{ "Update (Kannada)": "kn" }}
                timelineText="Family update shared (Kannada)"
                approveLabel="Approve and share"
              />
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-border bg-surface px-4 py-4">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-sm font-medium">
                    <Languages aria-hidden className="size-4 text-brand" /> Family update in {LANG[bed.familyLanguage]}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">A plain-language update so every relative hears the same thing. You approve it before it is shared.</p>
                </div>
                <Button size="lg" variant="outline" onClick={() => setFamily(true)}>
                  <MessageSquareText /> Draft family update
                </Button>
              </div>
            )}
          </section>
        )}
      </div>
    </>
  );
}
