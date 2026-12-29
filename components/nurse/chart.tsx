"use client";

// NUR-02: Voice charting. "Hold to talk" plays a scripted phrase and turns it into structured
// entries; nothing is written to the chart until the nurse confirms each entry.
// Tablet-first: the talk button and all actions are large touch targets.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, HeartPulse, ListChecks, Mic, PenLine, Pill, RotateCcw, Sparkles, Trash2, X } from "lucide-react";
import { Waveform } from "@/components/ai/scribe";
import { EmptyState, Panel, RuleTag, Sparkline, StatusPill, type Tone } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { VitalsReading, VoiceEntry } from "@/data/nurse";
import { cohortLabels } from "@/data/personas";
import { usePatient, useQuery } from "@/lib/adapters/hooks";
import { earlyWarning, nurseApi, type ChartData } from "@/lib/adapters/nurse";
import { fmtTime, timeAgo } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";
import { BedTile, EwsBadge, ewsMeta } from "./shared";

interface Charted {
  at: string;
  entries: VoiceEntry[];
}

export function Chart({ patientId }: { patientId: string }) {
  const chart = useQuery(`nurse:chart:${patientId}`, () => nurseApi.chart(patientId));
  const patient = usePatient(patientId);
  const [charted, setCharted] = useShared<Charted | null>(`nurse:voice:${patientId}`, null);

  if (chart === undefined) return <div className="h-64 animate-pulse rounded-xl bg-muted/60" />;
  if (chart === null || !patient) {
    return (
      <EmptyState title="Patient not on this ward" body="Voice charting is available for the 12 patients of Ward 3B.">
        <Button asChild variant="outline" className="h-11 px-4">
          <Link href="/nurse">Back to the ward view</Link>
        </Button>
      </EmptyState>
    );
  }

  // A confirmed voice entry becomes the newest reading in the vitals table.
  const vitals = charted ? [...chart.vitals, mergeReading(chart.latest, charted)] : chart.vitals;
  const ews = earlyWarning(vitals[vitals.length - 1]);
  const flagged = ews.band !== "low";

  return (
    <div>
      <Link href="/nurse" className="mb-3 inline-flex h-9 items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft aria-hidden className="size-3.5" /> Ward view
      </Link>

      <section className="mb-5 flex flex-wrap items-center gap-4 rounded-xl border border-border bg-card p-4 shadow-[0_1px_2px_rgb(15_60_60/0.04)]">
        <BedTile bed={patient.bed} size="lg" tone={flagged ? (ewsMeta[ews.band].tone as "danger" | "warning") : "neutral"} />
        <div className="min-w-0 flex-1">
          <h1 className="text-[1.6rem] leading-tight font-semibold tracking-tight">
            <PatientLink id={patient.id} name={patient.name} className="font-semibold" />
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {patient.age} {patient.sex} · {patient.uhid} · {patient.doctor}
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">{patient.diagnosis}</p>
        </div>
        <div className="flex flex-col items-start gap-1.5 sm:items-end">
          <div className="flex items-center gap-2">
            <RuleTag />
            <EwsBadge ews={ews} size="md" />
          </div>
          <p className="text-xs text-muted-foreground">{ewsMeta[ews.band].action}</p>
          {patient.allergies.length > 0 ? <StatusPill tone="danger">Allergy: {patient.allergies.join(", ")}</StatusPill> : <span className="text-xs text-muted-foreground">No known allergies</span>}
        </div>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <VoiceCharting chart={chart} charted={charted} onCharted={setCharted} />
        <div className="space-y-5">
          <VitalsToday vitals={vitals} voiceAt={charted?.at} />
          <Panel title="Due for this patient" flush>
            <ul className="divide-y divide-border/70">
              {chart.tasks.map((t) => (
                <li key={t.id} className="flex min-h-11 items-center gap-3 px-4 py-2.5 text-[13px]">
                  <ListChecks aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1">{t.text}</span>
                  <span className="shrink-0 text-[11px] text-muted-foreground">{t.due}</span>
                </li>
              ))}
              {chart.meds.map((m) => (
                <li key={m.id} className="flex min-h-11 items-center gap-3 px-4 py-2.5 text-[13px]">
                  <Pill aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1">
                    {m.drug} {m.dose} · {m.route}
                  </span>
                  <Link href="/nurse/meds" className="shrink-0 text-[11px] font-medium text-brand hover:underline">
                    Due {fmtTime(m.due)}
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Recent entries" description="From every team, newest first. One source." flush>
            <ul className="divide-y divide-border/70" data-testid="recent-entries">
              {patient.timeline.slice(0, 5).map((e, i) => (
                <li key={i} className="px-4 py-2.5">
                  <p className="text-[13px] leading-snug">{e.text}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {cohortLabels[e.cohort]} · {e.actor} · {timeAgo(e.at)}
                  </p>
                </li>
              ))}
              {patient.timeline.length === 0 && <li className="px-4 py-5 text-center text-sm text-muted-foreground">No entries yet this admission.</li>}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function mergeReading(base: VitalsReading, c: Charted): VitalsReading {
  const next = { ...base, at: c.at };
  for (const e of c.entries) {
    if (e.id === "bp") {
      const [s, d] = e.value.split("/").map((x) => parseInt(x, 10));
      if (s) next.sys = s;
      if (d) next.dia = d;
    }
    const n = parseFloat(e.value);
    if (Number.isNaN(n)) continue;
    if (e.id === "pulse") next.pulse = n;
    if (e.id === "temp") next.temp = n;
    if (e.id === "spo2") next.spo2 = n;
  }
  return next;
}

/* ------------------------------------------------------------------------------------------ */
/* Voice charting                                                                              */
/* ------------------------------------------------------------------------------------------ */

type Phase = "idle" | "listening" | "parsing" | "review";
interface Row extends VoiceEntry {
  state: "pending" | "confirmed" | "discarded";
  editing?: boolean;
}

function summary(entries: VoiceEntry[]) {
  const vitals = entries.filter((e) => e.kind === "vital").map((e) => `${e.short} ${e.value}`);
  const meds = entries.filter((e) => e.kind === "med").map((e) => `${e.value.charAt(0).toLowerCase()}${e.value.slice(1)} given`);
  if (vitals.length && meds.length) return `Vitals charted by voice: ${vitals.join(", ")}; ${meds.join(", ")}`;
  if (vitals.length) return `Vitals charted by voice: ${vitals.join(", ")}`;
  return `Charted by voice: ${meds.join(", ")}`;
}

function VoiceCharting({ chart, charted, onCharted }: { chart: ChartData; charted: Charted | null; onCharted: (c: Charted | null) => void }) {
  const p = chart.patient;
  const words = chart.voice.phrase.split(" ");
  const [phase, setPhase] = useState<Phase>("idle");
  const [shown, setShown] = useState(0);
  const [rows, setRows] = useState<Row[]>([]);
  const [again, setAgain] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => () => void (timer.current && window.clearTimeout(timer.current)), []);

  // Word-by-word playback of the scripted phrase, then a short "structuring" pause.
  useEffect(() => {
    if (phase !== "listening") return;
    if (shown < words.length) {
      timer.current = window.setTimeout(() => setShown((n) => n + 1), shown === 0 ? 450 : 230);
    } else {
      timer.current = window.setTimeout(() => setPhase("parsing"), 500);
    }
    return () => void (timer.current && window.clearTimeout(timer.current));
  }, [phase, shown, words.length]);

  useEffect(() => {
    if (phase !== "parsing") return;
    timer.current = window.setTimeout(() => {
      setRows(chart.voice.entries.map((e) => ({ ...e, state: "pending" })));
      setPhase("review");
    }, 900);
    return () => void (timer.current && window.clearTimeout(timer.current));
  }, [phase, chart.voice.entries]);

  const start = () => {
    if (phase !== "idle") return;
    setShown(0);
    setPhase("listening");
  };

  const commit = (final: Row[]) => {
    const kept = final.filter((r) => r.state === "confirmed").map(({ state: _s, editing: _e, ...e }) => e);
    setPhase("idle");
    setAgain(false);
    setRows([]);
    if (kept.length === 0) return;
    const at = new Date().toISOString();
    const text = summary(kept);
    const refId = `voice-${p.id}`;
    onCharted({ at, entries: kept });
    const demo = useDemo.getState();
    demo.addTimeline(p.id, text, { refId });
    demo.addAudit({ action: "approved", targetId: refId, target: `Voice charting · ${p.name}`, sources: ["Voice entry"], note: text });
    useGame.getState().track("chart.confirmed");
    useGame.getState().award("careAction", "Confirmed voice-charted entries", { refId, once: true });
  };

  const update = (id: string, patch: Partial<Row>) => {
    const next = rows.map((r) => (r.id === id ? { ...r, ...patch } : r));
    setRows(next);
    // Once nothing is left pending, the confirmed entries are written to the chart.
    if (next.every((r) => r.state !== "pending") && !next.some((r) => r.editing)) commit(next);
  };
  const confirmAll = () => commit(rows.map((r) => (r.state === "pending" ? { ...r, state: "confirmed", editing: false } : r)));

  const showDone = charted && !again && phase === "idle";
  const pending = rows.filter((r) => r.state === "pending").length;

  return (
    <Panel
      title="Voice charting"
      description="Say the bed, the vitals and any medicine given. Vaidya turns it into chart entries for you to confirm."
      action={<StatusPill tone="brand">AI draft entries</StatusPill>}
      data-testid="voice-charting"
      data-phase={showDone ? "done" : phase}
    >
      {showDone ? (
        <div data-testid="voice-done">
          <div className="flex items-start gap-3 rounded-xl border border-success/30 bg-success-soft/50 p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-success-soft text-success">
              <Check aria-hidden className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Charted at {fmtTime(charted.at)}</p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">{summary(charted.entries)}. Added to the patient timeline for every team.</p>
            </div>
          </div>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {charted.entries.map((e) => (
              <li key={e.id} className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-success-soft text-success">{e.kind === "med" ? <Pill aria-hidden className="size-4" /> : <HeartPulse aria-hidden className="size-4" />}</span>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-muted-foreground">{e.label}</p>
                  <p className="tabular truncate text-sm font-semibold">
                    {e.value} <span className="text-xs font-normal text-muted-foreground">{e.unit}</span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <Button variant="outline" className="mt-4 h-11 px-4" onClick={() => setAgain(true)} data-testid="voice-again">
            <RotateCcw /> Chart another entry
          </Button>
        </div>
      ) : (
        <>
          {/* Talk button */}
          <div className="flex flex-col items-center gap-4 py-3 text-center">
            <button
              type="button"
              data-testid="hold-to-talk"
              aria-label="Hold to talk"
              aria-pressed={phase === "listening"}
              disabled={phase === "parsing" || phase === "review"}
              onPointerDown={start}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && start()}
              className={cn(
                "relative grid size-32 touch-none place-items-center rounded-full text-primary-foreground shadow-lg transition-transform outline-none select-none focus-visible:ring-4 focus-visible:ring-ring/40 active:scale-[0.97] disabled:opacity-40",
                phase === "listening" ? "bg-danger" : "bg-brand",
              )}
            >
              {phase === "listening" && <span className="animate-pulse-ring absolute inset-0 rounded-full bg-danger/40" />}
              <span className="relative flex flex-col items-center gap-1.5">
                <Mic aria-hidden className="size-9" />
                <span className="text-[13px] font-semibold">{phase === "listening" ? "Listening" : "Hold to talk"}</span>
              </span>
            </button>
            <Waveform active={phase === "listening"} bars={36} />

            <div className="flex min-h-[76px] w-full max-w-xl items-center justify-center rounded-xl border border-border bg-surface px-4 py-3" aria-live="polite">
              {phase === "idle" ? (
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Press and hold, or tap once, then speak. For example: <span className="text-foreground">“{chart.voice.phrase}”</span>
                </p>
              ) : (
                <p className="text-lg leading-snug font-medium text-foreground" data-testid="voice-transcript">
                  “
                  {words.slice(0, shown).map((w, i) => (
                    <motion.span key={i} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.15 }}>
                      {w}{" "}
                    </motion.span>
                  ))}
                  {phase === "listening" && <span className="ml-0.5 inline-block h-5 w-0.5 animate-pulse bg-brand align-middle" />}
                  {phase !== "listening" && "”"}
                </p>
              )}
            </div>
            {phase === "parsing" && (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Sparkles aria-hidden className="size-4 animate-pulse text-brand" /> Turning this into chart entries
              </p>
            )}
            {phase === "idle" && <p className="text-[11px] text-muted-foreground">Scripted playback in the prototype. Speech recognition in English, Hindi and Kannada comes in the pilot.</p>}
          </div>

          {/* Structured entries */}
          <AnimatePresence>
            {phase === "review" && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-2 border-t border-border/70 pt-4" data-testid="voice-entries">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">Check the entries</p>
                    <p className="text-xs text-muted-foreground">Nothing is charted until you confirm. Time of entry: {fmtTime(new Date())}.</p>
                  </div>
                  <Button className="h-11 px-5" onClick={confirmAll} disabled={pending === 0} data-testid="voice-confirm-all">
                    <Check /> Confirm all
                  </Button>
                </div>
                <ul className="space-y-2">
                  {rows.map((r) => (
                    <EntryRow key={r.id} r={r} onChange={(patch) => update(r.id, patch)} />
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </Panel>
  );
}

function EntryRow({ r, onChange }: { r: Row; onChange: (patch: Partial<Row>) => void }) {
  const [value, setValue] = useState(r.value);
  const discarded = r.state === "discarded";
  return (
    <li data-testid="voice-entry" data-state={r.state} className={cn("flex flex-wrap items-center gap-3 rounded-xl border px-3 py-2.5", r.state === "confirmed" ? "border-success/30 bg-success-soft/40" : discarded ? "border-border opacity-55" : "border-border bg-card")}>
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-lg", r.kind === "med" ? "bg-info-soft text-info" : "bg-brand-soft text-brand")}>{r.kind === "med" ? <Pill aria-hidden className="size-5" /> : <HeartPulse aria-hidden className="size-5" />}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium text-muted-foreground">{r.label}</p>
        {r.editing ? (
          <Input autoFocus value={value} onChange={(e) => setValue(e.target.value)} aria-label={r.label} className="mt-1 h-11 max-w-56 text-base" />
        ) : (
          <p className={cn("tabular text-lg leading-tight font-semibold", discarded && "line-through")}>
            {r.value} <span className="text-xs font-normal text-muted-foreground">{r.unit}</span>
          </p>
        )}
      </div>
      {r.state === "confirmed" ? (
        <StatusPill tone="success" size="md">
          Confirmed
        </StatusPill>
      ) : discarded ? (
        <StatusPill tone="neutral" size="md" icon={X}>
          Discarded
        </StatusPill>
      ) : r.editing ? (
        <Button className="h-11 px-4" onClick={() => onChange({ value: value.trim() || r.value, editing: false, state: "confirmed" })}>
          <Check /> Save and confirm
        </Button>
      ) : (
        <div className="flex items-center gap-1.5">
          <Button className="h-11 px-4" onClick={() => onChange({ state: "confirmed" })} data-testid="voice-confirm">
            <Check /> Confirm
          </Button>
          <Button variant="outline" className="h-11 px-3.5" onClick={() => onChange({ editing: true })} data-testid="voice-edit">
            <PenLine /> Edit
          </Button>
          <Button variant="ghost" className="h-11 px-3 text-muted-foreground" onClick={() => onChange({ state: "discarded" })} data-testid="voice-discard" aria-label={`Discard ${r.label}`}>
            <Trash2 /> <span className="hidden sm:inline">Discard</span>
          </Button>
        </div>
      )}
    </li>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Today's vitals                                                                              */
/* ------------------------------------------------------------------------------------------ */

function VitalsToday({ vitals, voiceAt }: { vitals: VitalsReading[]; voiceAt?: string }) {
  const last = vitals[vitals.length - 1];
  const ews = earlyWarning(last);
  const hit = (name: string) => ews.parts.some((x) => x.startsWith(name));
  const rows: { label: string; value: string; unit: string; data: number[]; tone: Tone; cells: string[] }[] = [
    { label: "Blood pressure", value: `${last.sys}/${last.dia}`, unit: "mmHg", data: vitals.map((v) => v.sys), tone: hit("Systolic") ? "danger" : "brand", cells: vitals.map((v) => `${v.sys}/${v.dia}`) },
    { label: "Pulse", value: String(last.pulse), unit: "/min", data: vitals.map((v) => v.pulse), tone: hit("Pulse") ? "danger" : "brand", cells: vitals.map((v) => String(v.pulse)) },
    { label: "Temperature", value: last.temp.toFixed(1), unit: "°C", data: vitals.map((v) => v.temp), tone: hit("Temp") ? "warning" : "brand", cells: vitals.map((v) => v.temp.toFixed(1)) },
    { label: "SpO2", value: `${last.spo2}`, unit: last.o2 ? "% on O2" : "%", data: vitals.map((v) => v.spo2), tone: hit("SpO2") ? "warning" : "brand", cells: vitals.map((v) => `${v.spo2}`) },
    { label: "Resp rate", value: String(last.rr), unit: "/min", data: vitals.map((v) => v.rr), tone: hit("Resp") ? "danger" : "brand", cells: vitals.map((v) => String(v.rr)) },
  ];
  const shown = vitals.slice(-4);
  return (
    <Panel title="Vitals: last 24 hours" description={`Last set at ${fmtTime(last.at)}${voiceAt ? " (charted by voice)" : ""}`} action={<EwsBadge ews={ews} />} flush data-testid="vitals-today">
      <div className="scrollbar-thin overflow-x-auto">
        <table className="w-full min-w-[430px] text-left text-[13px]">
          <thead>
            <tr className="border-b border-border/70 bg-surface text-[11px] font-medium text-muted-foreground">
              <th className="px-4 py-2 font-medium">Vital</th>
              <th className="px-2 py-2 font-medium">Trend</th>
              {shown.map((v, i) => (
                <th key={i} className={cn("tabular px-2 py-2 text-right font-medium whitespace-nowrap", i === shown.length - 1 && "pr-4 text-foreground")}>
                  {fmtTime(v.at)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {rows.map((r) => (
              <tr key={r.label}>
                <td className="px-4 py-2.5">
                  <span className="font-medium">{r.label}</span>
                  <span className="block text-[11px] text-muted-foreground">{r.unit}</span>
                </td>
                <td className="w-20 px-2 py-2.5">
                  <Sparkline data={r.data} tone={r.tone} height={24} />
                </td>
                {r.cells.slice(-4).map((c, i, arr) => (
                  <td key={i} className={cn("tabular px-2 py-2.5 text-right whitespace-nowrap", i === arr.length - 1 ? cn("pr-4 text-[15px] font-semibold", r.tone === "danger" && "text-danger", r.tone === "warning" && "text-warning") : "text-muted-foreground")}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
