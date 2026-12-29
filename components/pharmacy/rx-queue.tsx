"use client";

// PH-01: Prescription queue. The AI reads each prescription (Patram engine), maps brands to
// generics and flags interactions, doses, allergies, duplicates and look-alike names.
// The pharmacist resolves every flag: "Confirm with doctor" or "Override with a reason".

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Camera, Check, CircleCheck, Clock, Database, FileText, PackageCheck, Printer, ScanText, Send, ShieldCheck, TriangleAlert, UserRoundCheck } from "lucide-react";
import { SourceChips } from "@/components/ai/citations";
import { Avatar, EngineLabel, Field, Panel, StatusPill, comingSoon } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { usePersona } from "@/components/shell/app-shell";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { FLAG_SOURCE_LABEL, OVERRIDE_REASONS, type Prescription, type RxLine } from "@/data/pharmacy";
import type { RxFlag } from "@/lib/adapters/ai";
import { usePatients } from "@/lib/adapters/hooks";
import { fmtTime, timeAgo } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import type { Patient } from "@/lib/types";
import { cn } from "@/lib/utils";
import { RX_DISPENSED_KEY, RX_FLAGS_KEY, flagCitations, flagTypeMeta, type FlagResolution } from "./rx-meta";

const HANDWRITING = { fontFamily: '"Segoe Script", "Bradley Hand", "Snell Roundhand", "Apple Chancery", "Lucida Handwriting", "Brush Script MT", "URW Chancery L", cursive' } as const;

type Resolutions = Record<string, FlagResolution>;

function rxState(rx: Prescription, flags: RxFlag[], res: Resolutions, dispensed: Record<string, string>) {
  const open = flags.filter((f) => !res[f.id]).length;
  if (dispensed[rx.id]) return { key: "dispensed" as const, open };
  if (open > 0) return { key: "alert" as const, open };
  if (flags.length > 0) return { key: "resolved" as const, open };
  return { key: "clear" as const, open };
}

/* ----------------------------------------------------------------------------------------- */
/* Queue list                                                                                 */
/* ----------------------------------------------------------------------------------------- */

function QueueRow({ rx, patient, flags, res, dispensed, active, onSelect }: { rx: Prescription; patient?: Patient; flags: RxFlag[] | undefined; res: Resolutions; dispensed: Record<string, string>; active: boolean; onSelect: () => void }) {
  const st = flags ? rxState(rx, flags, res, dispensed) : null;
  const high = flags?.some((f) => f.severity === "high" && !res[f.id]);
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        data-testid="rx-row"
        data-rx={rx.id}
        aria-current={active}
        className={cn("relative flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50", active && "bg-brand-soft/50 hover:bg-brand-soft/50")}
      >
        {active && <span aria-hidden className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-brand" />}
        <Avatar name={patient?.name ?? rx.patientId} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium text-foreground">{patient?.name}</p>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-muted-foreground">
            {rx.source === "photo" ? <Camera aria-hidden className="size-3 shrink-0" /> : <FileText aria-hidden className="size-3 shrink-0" />}
            <span className="truncate">
              {rx.source === "photo" ? "Handwritten · " : ""}{rx.from.split(" · ")[0]} · {timeAgo(rx.receivedAt)}
            </span>
          </p>
        </div>
        {!st ? (
          <Skeleton className="h-5 w-16 rounded-full" />
        ) : st.key === "alert" ? (
          <StatusPill tone={high ? "danger" : "warning"}>
            {st.open} alert{st.open > 1 ? "s" : ""}
          </StatusPill>
        ) : st.key === "resolved" ? (
          <StatusPill tone="info" icon={UserRoundCheck}>
            Resolved
          </StatusPill>
        ) : st.key === "dispensed" ? (
          <StatusPill tone="neutral" icon={PackageCheck}>
            Dispensed
          </StatusPill>
        ) : (
          <StatusPill tone="success">No issues</StatusPill>
        )}
      </button>
    </li>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* The photographed slip (drawn in CSS: no image files)                                       */
/* ----------------------------------------------------------------------------------------- */

function PhotoSlip({ rx, patient }: { rx: Prescription; patient?: Patient }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-muted/60 px-5 py-6">
      <span className="absolute top-2.5 left-3 inline-flex items-center gap-1 text-[10.5px] font-medium text-muted-foreground">
        <Camera aria-hidden className="size-3" /> Photo from the pharmacy counter · {fmtTime(rx.receivedAt)}
      </span>
      <div
        aria-label="Photographed handwritten prescription"
        className="relative mx-auto mt-4 max-w-[19rem] -rotate-[1.6deg] rounded-[3px] border border-border/80 bg-card px-5 pt-4 pb-5 shadow-[0_10px_24px_-12px_rgb(15_60_60/0.35),0_1px_2px_rgb(15_60_60/0.08)]"
        style={{ backgroundImage: "repeating-linear-gradient(to bottom, transparent 0, transparent 27px, color-mix(in oklab, var(--border) 55%, transparent) 27px, color-mix(in oklab, var(--border) 55%, transparent) 28px)", backgroundPositionY: "58px" }}
      >
        <div className="border-b border-brand/30 pb-2">
          <p className="text-[10px] font-semibold tracking-[0.14em] text-brand-strong uppercase">Sunrise Multispeciality Hospital</p>
          <p className="text-[9.5px] text-muted-foreground">
            {rx.prescriber} · {rx.from.split(" · ")[1] ?? rx.from}
          </p>
        </div>
        <div className="pt-2 text-[15px] leading-[28px] text-foreground/85 italic" style={HANDWRITING}>
          <p className="truncate">
            {patient?.name}, {patient?.age}/{patient?.sex}
          </p>
          <p className="text-xl leading-[28px] not-italic" style={HANDWRITING}>
            ℞
          </p>
          {rx.lines.map((l, i) => (
            <div key={i}>
              <p className="truncate">
                {i + 1}. {l.written}
              </p>
              <p className="truncate pl-5 text-[13px] text-foreground/70">
                {shorthand(l)} × {l.duration.replace(" days", "d")}
              </p>
            </div>
          ))}
          {rx.advice && <p className="truncate text-[13px] text-foreground/70">Adv: {rx.advice}</p>}
          <p className="mt-[28px] text-right text-[17px] leading-[28px]">{rx.prescriber.replace("Dr ", "").split(" ")[0]}</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] whitespace-nowrap text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <ScanText aria-hidden className="size-3.5 text-brand" />
          Read with <span className="tabular font-semibold text-foreground">{rx.readConfidence}%</span> confidence
        </span>
        {(rx.readConfidence ?? 100) < 90 && <StatusPill tone="warning">Check the handwriting</StatusPill>}
      </div>
    </div>
  );
}

/** Doctor-style shorthand for the slip: "1-0-1", "TDS", "SOS". */
function shorthand(l: RxLine) {
  const d = l.dose.toLowerCase();
  if (d.includes("if ")) return "1 tab SOS";
  if (d.includes("three times")) return "1-1-1";
  if (d.includes("twice")) return "1-0-1";
  if (d.includes("night")) return "0-0-1";
  return "1-0-0";
}

/* ----------------------------------------------------------------------------------------- */
/* One flag                                                                                   */
/* ----------------------------------------------------------------------------------------- */

function FlagCard({ flag, resolution, doctor, onConfirm, onOverride }: { flag: RxFlag; resolution?: FlagResolution; doctor: string; onConfirm: () => void; onOverride: () => void }) {
  const meta = flagTypeMeta[flag.type];
  const tone = flag.severity === "high" ? "danger" : "warning";
  const done = !!resolution;
  return (
    <motion.div
      layout
      data-testid="rx-flag"
      data-flag={flag.id}
      data-resolved={done}
      className={cn("overflow-hidden rounded-xl border", done ? "border-border bg-card" : tone === "danger" ? "border-danger/30 bg-danger-soft/40" : "border-warning/35 bg-warning-soft/40")}
    >
      <div className="flex gap-3 p-4">
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", done ? "bg-muted text-muted-foreground" : tone === "danger" ? "bg-danger-soft text-danger" : "bg-warning-soft text-warning")}>
          <meta.icon aria-hidden className="size-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill tone={done ? "neutral" : tone} icon={TriangleAlert}>
              {flag.severity === "high" ? "High" : "Medium"} · {meta.label}
            </StatusPill>
            <span className="inline-flex items-center gap-1 text-[10.5px] text-muted-foreground">
              <Database aria-hidden className="size-3" /> {FLAG_SOURCE_LABEL}
            </span>
          </div>
          <p className="mt-2 text-sm leading-snug font-semibold text-foreground">{flag.text}</p>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{flag.detail}</p>
          <SourceChips citations={flagCitations(flag)} className="mt-3" label="Hospital source" />
        </div>
      </div>
      <div className={cn("flex flex-wrap items-center gap-2 border-t px-4 py-3", done ? "border-border/70 bg-muted/40" : "border-border/50 bg-card/70")}>
        {resolution ? (
          <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
            {resolution.status === "sent" ? (
              <StatusPill tone="info" icon={Clock} size="md">
                Sent to {resolution.detail} · awaiting reply
              </StatusPill>
            ) : (
              <StatusPill tone="neutral" icon={Check} size="md">
                Overridden with a reason
              </StatusPill>
            )}
            <span className="text-xs text-muted-foreground">
              {resolution.status === "overridden" && <>“{resolution.detail}”{resolution.note ? `: ${resolution.note}` : ""} · </>}
              {resolution.by}, {fmtTime(resolution.at)}
              {resolution.status === "sent" && " · this line stays on hold"}
            </span>
          </motion.div>
        ) : (
          <>
            <Button size="lg" onClick={onConfirm} data-testid="rx-confirm">
              <Send /> Confirm with {doctor}
            </Button>
            <Button size="lg" variant="outline" onClick={onOverride} data-testid="rx-override">
              Override with a reason
            </Button>
            <span className="ml-auto hidden text-[11px] text-muted-foreground sm:inline">The pharmacist decides. Every choice is logged.</span>
          </>
        )}
      </div>
    </motion.div>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* Override dialog                                                                            */
/* ----------------------------------------------------------------------------------------- */

function OverrideDialog({ flag, onClose, onSubmit }: { flag: RxFlag | null; onClose: () => void; onSubmit: (reason: string, note: string) => void }) {
  const [reason, setReason] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const close = () => {
    setReason(null);
    setNote("");
    onClose();
  };
  return (
    <Dialog open={!!flag} onOpenChange={(o) => !o && close()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Override this alert</DialogTitle>
          <DialogDescription>{flag?.text}. Pick the reason; it is saved in the audit trail with your name.</DialogDescription>
        </DialogHeader>
        <div role="radiogroup" aria-label="Reason for override" className="space-y-1.5">
          {OVERRIDE_REASONS.map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={reason === r}
              onClick={() => setReason(r)}
              className={cn("flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-[13px] transition-colors", reason === r ? "border-brand bg-brand-soft/60 text-foreground" : "border-border hover:bg-muted/60")}
            >
              <span className={cn("grid size-4 shrink-0 place-items-center rounded-full border", reason === r ? "border-brand bg-brand text-primary-foreground" : "border-border")}>{reason === r && <Check className="size-3" />}</span>
              {r}
            </button>
          ))}
        </div>
        <div>
          <label htmlFor="override-note" className="text-xs font-medium text-muted-foreground">
            Note (who you spoke to, what was agreed)
          </label>
          <Textarea id="override-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Spoke to the duty doctor at 11:40 am; INR to be checked tomorrow" className="mt-1.5 min-h-20" />
        </div>
        <DialogFooter>
          <Button variant="outline" size="lg" onClick={close}>
            Cancel
          </Button>
          <Button
            size="lg"
            disabled={!reason || note.trim().length < 3}
            data-testid="rx-override-submit"
            onClick={() => {
              if (reason) onSubmit(reason, note.trim());
              close();
            }}
          >
            Save override
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* Detail                                                                                     */
/* ----------------------------------------------------------------------------------------- */

function LineTable({ rx, flags, res }: { rx: Prescription; flags: RxFlag[]; res: Resolutions }) {
  const compact = rx.source === "photo";
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <div className="flex items-center justify-between gap-2 border-b border-border/70 bg-muted/40 px-4 py-2">
        <p className="text-xs font-semibold text-foreground">What Vaidya read</p>
        <p className="text-[11px] text-muted-foreground">Brand → generic from the hospital formulary</p>
      </div>
      <ul className="divide-y divide-border/70">
        {rx.lines.map((l, i) => {
          const mine = flags.filter((f) => l.flagIds?.includes(f.id));
          const open = mine.filter((f) => !res[f.id]);
          const held = mine.some((f) => res[f.id]?.status === "sent");
          return (
            <li key={i} className={cn("grid gap-x-4 gap-y-1.5 px-4 py-3", compact ? "grid-cols-[minmax(0,1fr)_auto] items-start [&>p]:col-start-1 [&>p]:row-start-2 [&>div:last-child]:row-span-2" : "sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] sm:items-center")} data-testid="rx-line">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[13px]">
                  {l.brand ? (
                    <>
                      <span className="rounded bg-muted px-1.5 py-0.5 font-medium text-foreground">{l.brand}</span>
                      <ArrowRight aria-label="maps to" className="size-3.5 shrink-0 text-muted-foreground" />
                      <span className="font-semibold text-foreground">{l.generic}</span>
                    </>
                  ) : (
                    <>
                      <span className="font-semibold text-foreground">{l.generic}</span>
                      <span className="text-[11px] text-muted-foreground">written by generic name</span>
                    </>
                  )}
                </p>
                {rx.source === "photo" && <p className="mt-0.5 text-[11px] text-muted-foreground">Written as “{l.written}”</p>}
              </div>
              <p className="min-w-0 text-xs leading-relaxed text-muted-foreground">
                {l.dose} · {l.duration} · <span className="tabular font-medium text-foreground/80">{l.qty}</span>
              </p>
              <div className="justify-self-end">
                {open.length > 0 ? (
                  <StatusPill tone={open.some((f) => f.severity === "high") ? "danger" : "warning"}>{flagTypeMeta[open[0].type].label}</StatusPill>
                ) : held ? (
                  <StatusPill tone="info" icon={Clock}>
                    On hold
                  </StatusPill>
                ) : mine.length > 0 ? (
                  <StatusPill tone="neutral" icon={Check}>
                    Overridden
                  </StatusPill>
                ) : (
                  <StatusPill tone="success">No issues</StatusPill>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function RxDetail({ rx, patient, flags }: { rx: Prescription; patient?: Patient; flags: RxFlag[] | undefined }) {
  const persona = usePersona();
  const [res, setRes] = useShared<Resolutions>(RX_FLAGS_KEY, {});
  const [dispensed, setDispensed] = useShared<Record<string, string>>(RX_DISPENSED_KEY, {});
  const [overriding, setOverriding] = useState<RxFlag | null>(null);

  const open = (flags ?? []).filter((f) => !res[f.id]);
  const held = (flags ?? []).some((f) => res[f.id]?.status === "sent");
  const isDispensed = !!dispensed[rx.id];
  const target = `Prescription check · ${patient?.name ?? rx.patientId}`;

  const resolve = (flag: RxFlag, r: Omit<FlagResolution, "at" | "by">) => {
    setRes((prev) => ({ ...prev, [flag.id]: { ...r, at: new Date().toISOString(), by: persona.name } }));
    useGame.getState().track("rx.resolved");
    useGame.getState().award("careAction", "Resolved a prescription alert", { refId: flag.id, once: true });
  };

  const confirm = (flag: RxFlag) => {
    const demo = useDemo.getState();
    demo.addTask({ toCohort: "doctor", patientId: rx.patientId, text: `Pharmacy asks you to confirm for ${patient?.name}: ${flag.text}. The line is on hold until you reply.` });
    demo.addAudit({ action: "sent", targetId: rx.id, target, sources: ["Sunrise Hospital Formulary"], note: `Confirm with ${rx.prescriber}: ${flag.text}` });
    demo.addTimeline(rx.patientId, `Pharmacy asked ${rx.prescriber} to confirm a prescription alert: ${flag.text}`, { refId: rx.id });
    resolve(flag, { status: "sent", detail: rx.prescriber });
    toast({ kind: "task", title: `Sent to ${rx.prescriber}`, body: "The task is in the doctor's inbox. The flagged line stays on hold." });
  };

  const override = (flag: RxFlag, reason: string, note: string) => {
    useDemo.getState().addAudit({ action: "overridden", targetId: rx.id, target, sources: ["Sunrise Hospital Formulary"], note: `Override: ${reason}. ${note}` });
    resolve(flag, { status: "overridden", detail: reason, note });
    toast({ kind: "info", title: "Override saved", body: "The reason is in the audit trail." });
  };

  const dispense = () => {
    setDispensed((prev) => ({ ...prev, [rx.id]: new Date().toISOString() }));
    useDemo.getState().addTimeline(rx.patientId, held ? "Pharmacy dispensed the cleared medicines; one line is on hold for the doctor's reply" : `Pharmacy dispensed ${rx.lines.length} medicine${rx.lines.length > 1 ? "s" : ""} against ${rx.source === "photo" ? "a handwritten prescription" : "an e-prescription"}`, { refId: rx.id });
    toast({ kind: "info", title: held ? "Cleared lines dispensed" : "Dispensed", body: `${patient?.name}: batch numbers recorded for recall tracing.` });
  };

  return (
    <Panel
      data-testid="rx-detail"
      data-rx={rx.id}
      title={
        <span className="flex flex-wrap items-center gap-2">
          <PatientLink id={rx.patientId} name={patient?.name} className="text-sm font-semibold" />
          <span className="text-xs font-normal text-muted-foreground">
            {patient?.age} y · {patient?.sex === "F" ? "Female" : "Male"} · {patient?.uhid}
          </span>
        </span>
      }
      description={
        <>
          {rx.source === "photo" ? "Photographed handwritten prescription" : "E-prescription"} from {rx.prescriber} · {rx.from} · received {timeAgo(rx.receivedAt)}
        </>
      }
      action={<EngineLabel engine="Patram" />}
    >
      <div className="space-y-4">
        <dl className="grid gap-4 rounded-xl bg-surface px-4 py-3 sm:grid-cols-[auto_1fr]">
          <Field label="Allergies on file">
            {patient?.allergies.length ? (
              <span className="flex flex-wrap gap-1.5">
                {patient.allergies.map((a) => (
                  <StatusPill key={a} tone="danger">
                    {a}
                  </StatusPill>
                ))}
              </span>
            ) : (
              <span className="text-[13px] text-muted-foreground">None recorded</span>
            )}
          </Field>
          <Field label="Current medicines">
            <span className="text-[13px] leading-relaxed text-foreground/85">{patient?.activeMeds.length ? patient.activeMeds.join(" · ") : <span className="text-muted-foreground">None on the record</span>}</span>
          </Field>
        </dl>

        {rx.source === "photo" ? (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
            <PhotoSlip rx={rx} patient={patient} />
            <div className="self-start">{flags ? <LineTable rx={rx} flags={flags} res={res} /> : <Skeleton className="h-32 w-full rounded-xl" />}</div>
          </div>
        ) : flags ? (
          <LineTable rx={rx} flags={flags} res={res} />
        ) : (
          <Skeleton className="h-32 w-full rounded-xl" />
        )}

        {!flags ? (
          <div className="flex items-center gap-2 rounded-xl border border-dashed border-border px-4 py-3 text-xs text-muted-foreground">
            <span className="size-2 animate-pulse rounded-full bg-brand" /> Checking dose, interactions, allergies and duplicates…
          </div>
        ) : flags.length === 0 ? (
          <div className="flex items-center gap-3 rounded-xl border border-success/30 bg-success-soft/40 px-4 py-3">
            <ShieldCheck aria-hidden className="size-5 shrink-0 text-success" />
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-foreground">No issues found</p>
              <p className="text-xs text-muted-foreground">Checked against the patient's allergies and current medicines for dose, interactions, duplicates and look-alike names. Source: {FLAG_SOURCE_LABEL}.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {flags.map((f) => (
              <FlagCard key={f.id} flag={f} resolution={res[f.id]} doctor={rx.prescriber} onConfirm={() => confirm(f)} onOverride={() => setOverriding(f)} />
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
          {isDispensed ? (
            <StatusPill tone="success" icon={PackageCheck} size="md">
              Dispensed at {fmtTime(dispensed[rx.id])}
            </StatusPill>
          ) : (
            <Button size="lg" disabled={!flags || open.length > 0} onClick={dispense} data-testid="rx-dispense">
              <PackageCheck /> {held ? "Dispense cleared lines" : "Dispense"}
            </Button>
          )}
          <Button size="lg" variant="outline" onClick={() => comingSoon("Printing medicine labels")}>
            <Printer /> Print labels
          </Button>
          <AnimatePresence mode="wait">
            {flags && open.length > 0 ? (
              <motion.span key="blocked" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-xs text-muted-foreground" data-testid="rx-dispense-hint">
                Resolve {open.length === 1 ? "the alert" : `all ${open.length} alerts`} above to dispense.
              </motion.span>
            ) : held && !isDispensed ? (
              <motion.span key="held" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-xs text-muted-foreground">
                The flagged line stays on hold until the doctor replies.
              </motion.span>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
      <OverrideDialog flag={overriding} onClose={() => setOverriding(null)} onSubmit={(reason, note) => overriding && override(overriding, reason, note)} />
    </Panel>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* Queue + detail                                                                             */
/* ----------------------------------------------------------------------------------------- */

export function RxQueue({ prescriptions, flags }: { prescriptions: Prescription[]; flags: Record<string, RxFlag[]> | undefined }) {
  const patients = usePatients();
  const byId = useMemo(() => new Map(patients.map((p) => [p.id, p])), [patients]);
  const [res] = useShared<Resolutions>(RX_FLAGS_KEY, {});
  const [dispensed] = useShared<Record<string, string>>(RX_DISPENSED_KEY, {});
  const [selected, setSelected] = useState(prescriptions[0]?.id);
  const [filter, setFilter] = useState<"all" | "alerts" | "photo">("all");

  const list = prescriptions.filter((rx) => (filter === "alerts" ? (flags?.[rx.id]?.length ?? 0) > 0 : filter === "photo" ? rx.source === "photo" : true));
  const rx = prescriptions.find((r) => r.id === selected) ?? prescriptions[0];
  const counts = { all: prescriptions.length, alerts: prescriptions.filter((r) => (flags?.[r.id]?.length ?? 0) > 0).length, photo: prescriptions.filter((r) => r.source === "photo").length };

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[22rem_minmax(0,1fr)]">
      <Panel
        title="Incoming prescriptions"
        description="Alerts first, then oldest first."
        flush
        data-testid="rx-queue"
        action={
          <StatusPill tone="neutral" icon={CircleCheck}>
            {Object.keys(dispensed).length} of {prescriptions.length} dispensed
          </StatusPill>
        }
      >
        <div className="flex gap-1 border-b border-border/70 px-3 py-2" role="tablist" aria-label="Filter prescriptions">
          {(
            [
              ["all", "All"],
              ["alerts", "With alerts"],
              ["photo", "Handwritten"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={filter === id}
              onClick={() => setFilter(id)}
              className={cn("rounded-md px-2.5 py-1 text-xs font-medium transition-colors", filter === id ? "bg-brand-soft text-brand-strong" : "text-muted-foreground hover:bg-muted")}
            >
              {label} <span className="tabular opacity-70">{counts[id]}</span>
            </button>
          ))}
        </div>
        <ul className="divide-y divide-border/70 xl:max-h-[44rem] xl:overflow-y-auto">
          {list.map((r) => (
            <QueueRow key={r.id} rx={r} patient={byId.get(r.patientId)} flags={flags?.[r.id]} res={res} dispensed={dispensed} active={r.id === rx.id} onSelect={() => setSelected(r.id)} />
          ))}
        </ul>
      </Panel>
      {rx && <RxDetail key={rx.id} rx={rx} patient={byId.get(rx.patientId)} flags={flags?.[rx.id]} />}
    </div>
  );
}
