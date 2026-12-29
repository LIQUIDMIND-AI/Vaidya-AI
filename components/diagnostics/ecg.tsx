"use client";

// DX-03: ECG worklist. One list for every request, ER chest pain pinned on top with a
// 10-minute timer. Tracings are filed to the patient record, not a phone gallery. The machine's
// own reading is shown only as device output: the cardiologist confirms (BR-20).

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Activity, Check, FileCheck2, HeartPulse, Play, RotateCcw, Send, Siren } from "lucide-react";
import { DeviceOutputTag, Field, Panel, Ring, StatusPill } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { Button } from "@/components/ui/button";
import type { EcgRequest } from "@/lib/adapters/diagnostics";
import { clock, fmtTime, timeAgo } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";

const TARGET_S = 600;

interface EcgState {
  status: "captured" | "filed";
  /** Seconds from request to tracing. */
  doorSec: number;
  at: string;
  sent?: boolean;
}

export const useEcgState = () => useShared<Record<string, EcgState>>("dx:ecg", {});

function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [active]);
  return now;
}

/** A decorative rhythm strip. It is drawn from a formula, not from any patient. */
function tracePath(rate: number, width: number, mid: number) {
  const beat = Math.max(70, Math.min(170, (60 / rate) * 150));
  let d = `M0,${mid}`;
  for (let x = 6; x < width; x += beat) {
    d += ` L${x + beat * 0.12},${mid} Q${x + beat * 0.18},${mid - 9} ${x + beat * 0.24},${mid}`; // P
    d += ` L${x + beat * 0.32},${mid} L${x + beat * 0.345},${mid + 6} L${x + beat * 0.375},${mid - 46} L${x + beat * 0.405},${mid + 12} L${x + beat * 0.43},${mid}`; // QRS
    d += ` L${x + beat * 0.5},${mid} Q${x + beat * 0.6},${mid - 16} ${x + beat * 0.7},${mid}`; // T
    d += ` L${x + beat},${mid}`;
  }
  return d;
}

function Tracing({ req, drawing }: { req: EcgRequest; drawing: boolean }) {
  const W = 900;
  const H = 150;
  const d = useMemo(() => tracePath(req.rate, W, 92), [req.rate]);
  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-card" data-testid="ecg-tracing">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-40 w-full" preserveAspectRatio="xMinYMid slice" role="img" aria-label="Decorative ECG rhythm strip">
        <defs>
          <pattern id={`g-${req.id}`} width="15" height="15" patternUnits="userSpaceOnUse">
            <path d="M15 0H0V15" fill="none" stroke="var(--border)" strokeWidth="0.6" />
          </pattern>
          <pattern id={`G-${req.id}`} width="75" height="75" patternUnits="userSpaceOnUse">
            <rect width="75" height="75" fill={`url(#g-${req.id})`} />
            <path d="M75 0H0V75" fill="none" stroke="var(--border)" strokeWidth="1.4" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill={`url(#G-${req.id})`} />
        <motion.path key={drawing ? "draw" : "still"} d={d} fill="none" stroke="var(--foreground)" strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" initial={{ pathLength: drawing ? 0 : 1 }} animate={{ pathLength: 1 }} transition={{ duration: drawing ? 2.2 : 0, ease: "linear" }} />
        <text x={12} y={20} fontSize={11} fill="var(--muted-foreground)">
          II · 25 mm/s · 10 mm/mV
        </text>
      </svg>
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 px-3 py-1.5 text-[11px] text-muted-foreground">
        <span>12-lead ECG · rhythm strip preview</span>
        <span>Sample tracing for the prototype, not patient data</span>
      </figcaption>
    </figure>
  );
}

function statusOf(s?: EcgState): { label: string; tone: "neutral" | "info" | "success" } {
  if (!s) return { label: "Waiting", tone: "neutral" };
  return s.status === "filed" ? { label: "Filed to record", tone: "success" } : { label: "Tracing captured", tone: "info" };
}

function Row({ req, state, selected, now, onSelect }: { req: EcgRequest; state?: EcgState; selected: boolean; now: number; onSelect: () => void }) {
  const remaining = TARGET_S - (now - new Date(req.requestedAt).getTime()) / 1000;
  const st = statusOf(state);
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected}
        data-testid="ecg-row"
        data-er={req.er}
        className={cn("flex w-full items-center gap-3 px-4 py-3 text-left transition-colors outline-none hover:bg-surface focus-visible:bg-surface", selected && "bg-brand-soft/60 hover:bg-brand-soft/60")}
      >
        {req.er &&
          (state ? (
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-success-soft text-success">
              <Check className="size-5" />
            </span>
          ) : (
            <Ring value={Math.max(0, (remaining / TARGET_S) * 100)} size={44} tone={remaining <= 0 ? "danger" : remaining < 180 ? "warning" : "brand"} label={`${clock(remaining)} left of 10 minutes`}>
              <span className={cn("text-[10.5px]", remaining <= 0 && "text-danger")}>{remaining > 0 ? clock(remaining) : "0:00"}</span>
            </Ring>
          ))}
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-1.5">
            <span className="truncate text-[13px] font-semibold">{req.name}</span>
            <span className="shrink-0 text-[11px] text-muted-foreground">
              {req.age} {req.sex}
            </span>
          </span>
          <span className="block truncate text-xs text-muted-foreground">{req.reason}</span>
          <span className="tabular block text-[11px] text-muted-foreground">
            {req.location} · asked {timeAgo(req.requestedAt, new Date(now))}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          {req.er && !state && (
            <StatusPill tone={remaining <= 0 ? "danger" : "warning"} icon={Siren}>
              {remaining <= 0 ? "Over 10 min" : "ER chest pain"}
            </StatusPill>
          )}
          {(!req.er || state) && <StatusPill tone={st.tone}>{st.label}</StatusPill>}
        </span>
      </button>
    </li>
  );
}

export function EcgWorklist({ requests }: { requests: EcgRequest[] }) {
  const [states, setStates] = useEcgState();
  const [selectedId, setSelectedId] = useState(requests[0].id);
  const [capturing, setCapturing] = useState<string | null>(null);
  const now = useNow(true);

  const er = requests.filter((r) => r.er);
  const routine = requests.filter((r) => !r.er);
  const req = requests.find((r) => r.id === selectedId) ?? requests[0];
  const state = states[req.id];
  const waited = (now - new Date(req.requestedAt).getTime()) / 1000;
  const remaining = TARGET_S - waited;
  const filed = Object.values(states).filter((s) => s.status === "filed").length;

  const start = () => {
    const id = req.id;
    const doorSec = Math.round((Date.now() - new Date(req.requestedAt).getTime()) / 1000);
    setCapturing(id);
    setTimeout(() => {
      setStates((p) => ({ ...p, [id]: { status: "captured", doorSec, at: new Date().toISOString() } }));
      setCapturing((c) => (c === id ? null : c));
    }, 2300);
  };

  const file = () => {
    if (!state) return;
    setStates((p) => ({ ...p, [req.id]: { ...state, status: "filed", at: new Date().toISOString(), sent: req.er } }));
    const demo = useDemo.getState();
    const game = useGame.getState();
    if (req.patientId) demo.addTimeline(req.patientId, `ECG tracing filed to the record (${req.reason.toLowerCase()})`, { refId: req.id });
    if (req.er) {
      // The mission is about ER chest pain inside 10 minutes, so only those move it.
      if (state.doorSec <= TARGET_S) game.track("dx.ecgDone");
      demo.addTask({ toCohort: "doctor", text: `ER ECG for ${req.name} is in the record: please confirm. Device output attached.`, patientId: req.patientId });
    }
    game.award("careAction", "Filed an ECG to the record", { refId: req.id, once: true });
  };

  const stepAt = state?.status === "filed" ? 3 : state ? 1 : 0;

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)]">
      <Panel title="Requests" description={`${requests.length} today · ${filed} filed to the record`} flush data-testid="ecg-list">
        <p className="flex items-center gap-1.5 border-b border-border/70 bg-danger-soft/60 px-4 py-1.5 text-[11px] font-semibold tracking-wide text-danger uppercase">
          <Siren aria-hidden className="size-3.5" /> ER chest pain · ECG within 10 minutes
        </p>
        <ul className="divide-y divide-border/70 border-b border-border/70">
          {er.map((r) => (
            <Row key={r.id} req={r} state={states[r.id]} selected={r.id === req.id} now={now} onSelect={() => setSelectedId(r.id)} />
          ))}
        </ul>
        <p className="border-b border-border/70 bg-surface px-4 py-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Routine · in order of request</p>
        <ul className="divide-y divide-border/70">
          {routine.map((r) => (
            <Row key={r.id} req={r} state={states[r.id]} selected={r.id === req.id} now={now} onSelect={() => setSelectedId(r.id)} />
          ))}
        </ul>
      </Panel>

      <Panel
        data-testid="ecg-detail"
        title={
          <span className="flex flex-wrap items-center gap-2">
            {req.patientId ? <PatientLink id={req.patientId} name={req.name} className="text-sm font-semibold" /> : req.name}
            <span className="text-xs font-normal text-muted-foreground">
              {req.age} {req.sex} · {req.location}
            </span>
          </span>
        }
        description={req.reason}
        action={
          req.er ? (
            <StatusPill tone="warning" icon={Siren} size="md">
              ER chest pain
            </StatusPill>
          ) : (
            <StatusPill tone="neutral" size="md">
              Routine
            </StatusPill>
          )
        }
      >
        <ol className="mb-4 grid grid-cols-3 gap-2 text-xs">
          {["Request", "Tracing captured", "Filed to record"].map((label, i) => (
            <li key={label} className={cn("flex items-center gap-2 rounded-lg border px-3 py-2", i < stepAt ? "border-success/30 bg-success-soft text-success" : i === stepAt ? "border-brand/40 bg-brand-soft font-medium text-brand-strong" : "border-border text-muted-foreground")}>
              <span className="tabular grid size-5 shrink-0 place-items-center rounded-full bg-card text-[11px] font-semibold">{i < stepAt ? <Check className="size-3" /> : i + 1}</span>
              <span className="truncate">{label}</span>
            </li>
          ))}
        </ol>

        {!state && capturing !== req.id && (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-surface px-6 py-9 text-center">
            {req.er ? (
              <>
                <Ring value={Math.max(0, (remaining / TARGET_S) * 100)} size={112} stroke={8} tone={remaining <= 0 ? "danger" : remaining < 180 ? "warning" : "brand"} label={`${clock(remaining)} left of 10 minutes`}>
                  <span className="flex flex-col items-center">
                    <span className={cn("text-2xl leading-none font-semibold", remaining <= 0 && "text-danger")} data-testid="ecg-timer">
                      {clock(remaining)}
                    </span>
                    <span className="mt-1 text-[10px] font-normal text-muted-foreground">of 10:00 left</span>
                  </span>
                </Ring>
                <p className="mt-4 text-sm font-medium">{remaining > 0 ? "Chest pain in the ER: this one goes first" : "Past the 10-minute target: take it now"}</p>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">The clock started when the ER doctor asked for the ECG at {fmtTime(req.requestedAt)}. Routine requests wait behind it.</p>
              </>
            ) : (
              <>
                <span className="grid size-12 place-items-center rounded-full bg-brand-soft text-brand">
                  <HeartPulse className="size-6" />
                </span>
                <p className="mt-3 text-sm font-medium">Ready when you reach the patient</p>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
                  Asked by {req.requestedBy} at {fmtTime(req.requestedAt)}.
                </p>
              </>
            )}
            <Button size="lg" className="mt-5 h-11 px-5 text-sm" onClick={start} data-testid="ecg-start">
              <Play /> Start ECG
            </Button>
          </div>
        )}

        {capturing === req.id && (
          <div>
            <Tracing req={req} drawing />
            <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
              <Activity aria-hidden className="size-3.5 animate-pulse text-brand" /> Recording from the ECG cart…
            </p>
          </div>
        )}

        {state && capturing !== req.id && (
          <div className="space-y-4">
            <Tracing req={req} drawing={false} />

            <div className="rounded-xl border border-info/30 bg-info-soft/50 px-4 py-3" data-testid="device-output">
              <DeviceOutputTag>Device output · not interpreted by Vaidya · cardiologist confirms</DeviceOutputTag>
              <p className="mt-2 font-mono text-[12.5px] leading-relaxed text-foreground/90">{req.deviceText}</p>
              <p className="mt-2 text-[11px] text-muted-foreground">Printed by the ECG machine. Vaidya files it with the tracing and adds nothing to it.</p>
            </div>

            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Field label="Asked by">{req.requestedBy}</Field>
              <Field label="Asked at">{fmtTime(req.requestedAt)}</Field>
              <Field label={req.er ? "Door-to-ECG" : "Request-to-ECG"}>
                <span className="tabular">{Math.floor(state.doorSec / 60)} min {state.doorSec % 60} s</span>
              </Field>
              <Field label="10-minute target">{req.er ? state.doorSec <= TARGET_S ? <StatusPill tone="success">Met</StatusPill> : <StatusPill tone="danger">Missed</StatusPill> : <span className="text-muted-foreground">Routine</span>}</Field>
            </dl>

            <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
              {state.status === "captured" ? (
                <>
                  <Button size="lg" onClick={file} data-testid="ecg-file">
                    <FileCheck2 /> File to record
                  </Button>
                  <Button size="lg" variant="outline" onClick={() => setStates((p) => Object.fromEntries(Object.entries(p).filter(([k]) => k !== req.id)))}>
                    <RotateCcw /> Repeat tracing
                  </Button>
                  <span className="ml-auto text-[11px] text-muted-foreground">Goes to the patient record, not a phone gallery.</span>
                </>
              ) : (
                <>
                  <StatusPill tone="success" icon={FileCheck2} size="md">
                    Filed to record at {fmtTime(state.at)}
                  </StatusPill>
                  <Button
                    size="lg"
                    variant="outline"
                    className="ml-auto"
                    disabled={state.sent}
                    onClick={() => {
                      setStates((p) => ({ ...p, [req.id]: { ...state, sent: true } }));
                      useDemo.getState().addTask({ toCohort: "doctor", text: `ECG for ${req.name} needs the cardiologist's confirmation (device output attached)`, patientId: req.patientId });
                    }}
                  >
                    <Send /> {state.sent ? "Sent to cardiologist" : "Send to cardiologist"}
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}
