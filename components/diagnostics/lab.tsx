"use client";

// DX-01: Sample tracker (ward draw list, tube colours, status from collected to resulted,
// recollection log) · DX-02: Critical value call chain.

import { useMemo, useState } from "react";
import { Check, ChevronDown, CircleAlert, Printer, RotateCcw, Siren, Syringe } from "lucide-react";
import { Illustrative, Panel, StatusPill, comingSoon } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { usePersona } from "@/components/shell/app-shell";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SAMPLE_STEPS, type CriticalCase, type Draw, type Recollection, type Sample, type SampleStatus, type TubeId } from "@/lib/adapters/diagnostics";
import { fmtTime, timeAgo } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";
import { AckLoop, useLoop } from "./ack-loop";
import { Tube } from "./shared";

type Tubes = Record<TubeId, { name: string; additive: string; color: string }>;

/* ------------------------------------------------------------------------------------------ */
/* Ward draw list                                                                              */
/* ------------------------------------------------------------------------------------------ */

export const useDrawState = () => useShared<Record<string, string>>("dx:draws", {});

export function DrawList({ draws, tubes }: { draws: Draw[]; tubes: Tubes }) {
  const [done, setDone] = useDrawState();
  const left = draws.filter((d) => !done[d.id]).length;
  return (
    <Panel
      title="Ward draw list"
      description="The right tube for every test, so nothing has to be collected twice."
      action={
        <>
          <StatusPill tone={left ? "info" : "success"}>{left ? `${left} to draw` : "Round complete"}</StatusPill>
          <Button variant="outline" onClick={() => comingSoon("Printing barcode labels")}>
            <Printer /> Print labels
          </Button>
        </>
      }
      flush
      data-testid="draw-list"
    >
      <ul className="divide-y divide-border/70">
        {draws.map((d) => {
          const at = done[d.id];
          return (
            <li key={d.id} className={cn("px-4 py-3", at && "bg-surface/60")} data-testid="draw-row">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <PatientLink id={d.patientId} name={d.name} className="text-[13px] font-semibold" />
                  <span className="tabular ml-2 text-[11px] text-muted-foreground">
                    {d.ward} · bed {d.bed}
                  </span>
                </div>
                {at ? (
                  <StatusPill tone="success" icon={Check}>
                    Collected {fmtTime(at)}
                  </StatusPill>
                ) : (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setDone((p) => ({ ...p, [d.id]: new Date().toISOString() }));
                      useGame.getState().track("dx.collected");
                      useDemo.getState().addTimeline(d.patientId, `Blood samples collected: ${d.tests.map((t) => t.test).join(", ")}`);
                    }}
                  >
                    <Syringe /> Mark collected
                  </Button>
                )}
              </div>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {d.tests.map((t) => (
                  <li key={t.test} className="inline-flex items-center gap-2.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-[13px]">
                    <span>{t.test}</span>
                    <span aria-hidden className="h-3.5 w-px bg-border" />
                    <Tube tube={t.tube} tubes={tubes} />
                  </li>
                ))}
              </ul>
              {d.note && <p className="mt-1.5 text-[11px] text-warning">{d.note}</p>}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Critical value loop                                                                          */
/* ------------------------------------------------------------------------------------------ */

function CriticalOpen({ c }: { c: CriticalCase }) {
  const [loop] = useLoop(c.id);
  const closed = !!loop.ackAt;
  return (
    <div className={cn("rounded-xl border", closed ? "border-border" : "border-danger/40")} data-testid="critical-open">
      <div className={cn("flex flex-wrap items-start justify-between gap-3 rounded-t-xl px-4 py-3", closed ? "bg-surface" : "bg-danger-soft")}>
        <div className="min-w-0">
          <p className={cn("flex items-center gap-1.5 text-[11px] font-semibold tracking-wide uppercase", closed ? "text-muted-foreground" : "text-danger")}>
            <Siren aria-hidden className="size-3.5" /> Critical value · {c.sampleId}
          </p>
          <p className="tabular mt-1 text-2xl leading-none font-semibold tracking-tight">
            {c.analyte} {c.value}
          </p>
          <p className="tabular mt-1.5 text-xs text-muted-foreground">
            Reference {c.range}
            {c.previous && ` · previous ${c.previous}`}
          </p>
        </div>
        <div className="text-right">
          <PatientLink id={c.patientId} name={c.name} className="text-sm font-semibold" />
          <p className="text-xs text-muted-foreground">{c.ward}</p>
          <Illustrative className="mt-1.5" />
        </div>
      </div>
      <div className="px-4 py-4">
        <AckLoop
          id={c.id}
          steps={c.chain}
          startLabel="Verify and start call chain"
          startHint="Releasing a critical result starts the chain: ward nurse, then the resident, then the consultant, until one of them acknowledges."
          onAck={({ minutes, step }) => {
            const demo = useDemo.getState();
            demo.addAudit({ action: "acknowledged", targetId: c.id, target: `Critical value · ${c.analyte} ${c.value} · ${c.name}`, actor: step.name, sources: ["Lab result", "Call chain log"], note: `Acknowledged by the ${step.role.toLowerCase()} in ${minutes} min` });
            demo.addTimeline(c.patientId, `Critical ${c.analyte.toLowerCase()} ${c.value} acknowledged by ${step.name} (${step.role.toLowerCase()}) in ${minutes} min`, { refId: c.id });
            useGame.getState().track("dx.critAck");
          }}
        />
      </div>
    </div>
  );
}

export function CriticalPanel({ cases }: { cases: CriticalCase[] }) {
  const open = cases.filter((c) => !c.closed);
  const closed = cases.filter((c) => c.closed);
  return (
    <Panel title="Critical value loop" description="No more five phone calls: the chain runs by itself and the acknowledgement is on the record." data-testid="critical-panel">
      <div className="space-y-3">
        {open.map((c) => (
          <CriticalOpen key={c.id} c={c} />
        ))}
        <div>
          <p className="mb-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Closed earlier today</p>
          <ul className="divide-y divide-border/70 rounded-xl border border-border">
            {closed.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3.5 py-2.5 text-[13px]">
                <span className="tabular font-semibold">
                  {c.analyte} {c.value}
                </span>
                <PatientLink id={c.patientId} name={c.name} className="text-[13px]" />
                <span className="ml-auto flex items-center gap-2">
                  <span className="text-[11px] text-muted-foreground">
                    {c.closed!.by} · {timeAgo(c.closed!.at)}
                  </span>
                  <StatusPill tone="success" icon={Check}>
                    Acknowledged in {c.closed!.minutes} min
                  </StatusPill>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Sample tracker                                                                               */
/* ------------------------------------------------------------------------------------------ */

interface SampleOverride {
  status?: SampleStatus;
  recollect?: string;
}

export const useSampleState = () => useShared<Record<string, SampleOverride>>("dx:samples", {});
export const useRecollectLog = () => useShared<Recollection[]>("dx:recollections", []);

const stepLabel: Record<SampleStatus, string> = { collected: "Collected", received: "Received in lab", processing: "On analyser", resulted: "Resulted" };
const nextLabel: Record<SampleStatus, string | null> = { collected: "Receive", received: "Load", processing: "Release", resulted: null };

function Stepper({ status, rejected }: { status: SampleStatus; rejected?: boolean }) {
  const at = SAMPLE_STEPS.indexOf(status);
  return (
    <div className="flex items-center gap-2" role="img" aria-label={`Step ${at + 1} of 4: ${stepLabel[status]}`}>
      <span className="flex items-center gap-0.5">
        {SAMPLE_STEPS.map((s, i) => (
          <span key={s} className={cn("h-1.5 w-5 rounded-full", rejected ? "bg-danger/30" : i <= at ? (status === "resulted" ? "bg-success" : "bg-brand") : "bg-muted")} />
        ))}
      </span>
      <span className={cn("text-xs whitespace-nowrap", rejected ? "text-muted-foreground line-through" : "text-foreground/85")}>{stepLabel[status]}</span>
    </div>
  );
}

const FILTERS: { id: SampleStatus | "all" | "critical"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "collected", label: "Collected" },
  { id: "received", label: "Received" },
  { id: "processing", label: "On analyser" },
  { id: "resulted", label: "Resulted" },
  { id: "critical", label: "Critical" },
];

export function SampleTracker({ samples, tubes, reasons }: { samples: Sample[]; tubes: Tubes; reasons: string[] }) {
  const persona = usePersona();
  const [over, setOver] = useSampleState();
  const [, setLog] = useRecollectLog();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");

  const rows = useMemo(() => samples.map((s) => ({ ...s, status: over[s.id]?.status ?? s.status, recollect: over[s.id]?.recollect })), [samples, over]);
  const count = (f: (typeof FILTERS)[number]["id"]) => (f === "all" ? rows.length : f === "critical" ? rows.filter((r) => r.critical).length : rows.filter((r) => r.status === f).length);
  const shown = rows.filter((r) => (filter === "all" ? true : filter === "critical" ? !!r.critical : r.status === filter));

  const advance = (s: Sample & { status: SampleStatus }) => {
    const next = SAMPLE_STEPS[SAMPLE_STEPS.indexOf(s.status) + 1];
    if (next) setOver((p) => ({ ...p, [s.id]: { ...p[s.id], status: next } }));
  };
  const reject = (s: Sample, reason: string) => {
    setOver((p) => ({ ...p, [s.id]: { ...p[s.id], recollect: reason } }));
    setLog((l) => [{ id: `rc-${s.id}`, sampleId: s.id, name: s.name, test: s.test, reason, at: new Date().toISOString(), by: persona.name }, ...l]);
    useDemo.getState().addTask({ toCohort: "nurse", text: `Recollection needed for ${s.name} (${s.test}): sample ${reason.toLowerCase()}`, patientId: s.patientId });
  };

  return (
    <Panel
      title="Sample tracker"
      description="Every sample from the bedside to the result. Turnaround is measured against the lab's own target for each test."
      action={<Illustrative />}
      flush
      data-testid="sample-tracker"
    >
      <div className="flex flex-wrap gap-1.5 border-b border-border/70 px-4 py-2.5" role="tablist" aria-label="Filter samples">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={cn("tabular inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition-colors", filter === f.id ? "border-brand bg-brand-soft font-medium text-brand-strong" : "border-border hover:bg-muted")}
          >
            {f.label}
            <span className={cn("rounded px-1 text-[10.5px]", filter === f.id ? "bg-card" : "bg-muted text-muted-foreground")}>{count(f.id)}</span>
          </button>
        ))}
      </div>
      <div className="max-h-[30rem] overflow-auto">
        <table className="w-full min-w-[52rem] text-left text-[13px]">
          <thead className="sticky top-0 z-10 bg-card text-[11px] tracking-wide text-muted-foreground uppercase">
            <tr className="border-b border-border/70 [&>th]:px-4 [&>th]:py-2 [&>th]:font-medium">
              <th>Sample</th>
              <th>Patient</th>
              <th>Test and tube</th>
              <th>Status</th>
              <th>Turnaround</th>
              <th className="text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {shown.map((s) => {
              const late = s.elapsedMin > s.targetMin;
              return (
                <tr key={s.id} data-testid="sample-row" className={cn("[&>td]:px-4 [&>td]:py-2.5", s.critical && "bg-danger-soft/40")}>
                  <td className="tabular whitespace-nowrap">
                    <span className="font-medium">{s.id}</span>
                    <span className="block text-[11px] text-muted-foreground">{fmtTime(s.collectedAt)}</span>
                  </td>
                  <td>
                    {s.patientId ? <PatientLink id={s.patientId} name={s.name} className="text-[13px] font-medium" /> : s.name}
                    <span className="block text-[11px] text-muted-foreground">{s.ward}</span>
                  </td>
                  <td>
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      {s.test}
                      {s.critical && (
                        <StatusPill tone="danger" icon={CircleAlert}>
                          Critical: {s.critical.analyte} {s.critical.value}
                        </StatusPill>
                      )}
                    </span>
                    <Tube tube={s.tube} tubes={tubes} />
                  </td>
                  <td>
                    <Stepper status={s.status} rejected={!!s.recollect} />
                    {s.recollect && (
                      <StatusPill tone="danger" icon={RotateCcw} className="mt-1">
                        Recollect: {s.recollect}
                      </StatusPill>
                    )}
                  </td>
                  <td className="tabular whitespace-nowrap">
                    <span className={cn("font-medium", late && "text-danger")}>{s.elapsedMin} min</span>
                    <span className="text-muted-foreground"> / {s.targetMin} target</span>
                    {late && (
                      <StatusPill tone="danger" className="mt-0.5 flex">
                        Over target
                      </StatusPill>
                    )}
                  </td>
                  <td>
                    <div className="flex justify-end gap-1.5">
                      {!s.recollect && nextLabel[s.status] && (
                        <Button variant="outline" size="sm" onClick={() => advance(s)}>
                          {nextLabel[s.status]}
                        </Button>
                      )}
                      {!s.recollect && s.status !== "resulted" && s.status !== "collected" && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" aria-label={`Reject sample ${s.id}`}>
                              Reject <ChevronDown />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-52">
                            <DropdownMenuLabel>Reason for recollection</DropdownMenuLabel>
                            {reasons.map((r) => (
                              <DropdownMenuItem key={r} onSelect={() => reject(s, r)}>
                                {r}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                      {s.status === "resulted" && !s.recollect && <span className="text-[11px] text-muted-foreground">Released</span>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

export function RecollectionLog({ seed }: { seed: Recollection[] }) {
  const [log] = useRecollectLog();
  const all = [...log, ...seed];
  const byReason = all.reduce<Record<string, number>>((m, r) => ({ ...m, [r.reason]: (m[r.reason] ?? 0) + 1 }), {});
  return (
    <Panel
      title="Recollection log"
      description="Every rejected sample with its reason. The pattern shows where to train, not whom to blame."
      action={<StatusPill tone={log.length ? "warning" : "success"}>{log.length ? `${log.length} today` : "0 today"}</StatusPill>}
      flush
      data-testid="recollection-log"
    >
      <div className="flex flex-wrap gap-1.5 border-b border-border/70 px-4 py-2.5">
        {Object.entries(byReason).map(([r, n]) => (
          <span key={r} className="tabular rounded-md bg-muted px-2 py-0.5 text-[11px] text-foreground/80">
            {r} <span className="font-semibold">{n}</span>
          </span>
        ))}
        <span className="ml-auto text-[11px] text-muted-foreground">this week</span>
      </div>
      <ul className="divide-y divide-border/70">
        {all.slice(0, 6).map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-0.5 px-4 py-2.5 text-[13px]">
            <span className="tabular text-xs text-muted-foreground">{r.sampleId}</span>
            <span className="font-medium">{r.name}</span>
            <span className="text-muted-foreground">{r.test}</span>
            <span className="ml-auto flex items-center gap-2">
              <span className="text-[11px] text-muted-foreground">
                {r.by} · {timeAgo(r.at)}
              </span>
              <StatusPill tone="warning" icon={RotateCcw}>
                {r.reason}
              </StatusPill>
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
