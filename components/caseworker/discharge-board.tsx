"use client";

// CW-01: Discharge readiness board.
// Columns: Planned, Medically fit, Blocked, Ready, Discharged. Blocked / Ready is DERIVED from the
// blockers, which read the shared facts other workspaces write (summary signed, final approval,
// discharge medicines). So when the doctor signs a summary, the card moves here by itself.

import { useEffect, useMemo, useRef, useState } from "react";
import { DndContext, DragOverlay, KeyboardSensor, PointerSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent, type DragStartEvent } from "@dnd-kit/core";
import { LayoutGroup, motion } from "framer-motion";
import { ArrowRight, BedDouble, BellRing, CalendarClock, Check, CircleCheck, CircleDashed, ClipboardList, DoorOpen, EllipsisVertical, GripVertical, Hourglass, LogOut, ShieldCheck, Stethoscope, type LucideIcon } from "lucide-react";
import { Panel, StatusPill, WaitChip, type Tone } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { BLOCKER_META, type BaseStage, type BlockerKind, type BlockerSeed, type BoardColumn, type DischargeCase } from "@/data/caseworker";
import { caseworkerApi } from "@/lib/adapters/caseworker";
import { usePatients, useQuery } from "@/lib/adapters/hooks";
import { fmtDuration, fmtTime, timeAgo } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { K } from "@/lib/store/keys";
import type { Patient } from "@/lib/types";
import { cn } from "@/lib/utils";

/* ----------------------------------------------------------------------------------------- */
/* Model                                                                                      */
/* ----------------------------------------------------------------------------------------- */

interface LiveBlocker {
  kind: BlockerKind;
  since: string;
  done: boolean;
  /** Text shown on a ticked row. */
  doneText: string;
}

export interface LiveCase {
  id: string;
  patientId?: string;
  name: string;
  meta: string;
  where: string;
  bedId: string;
  payer: string;
  diagnosis?: string;
  note: string;
  expected?: string;
  column: BoardColumn;
  blockers: LiveBlocker[];
  open: LiveBlocker[];
  /** At least one blocker was cleared during the demo (not in the seed). */
  clearedLive: boolean;
  dischargedAt?: string;
}

const factKey: Record<BlockerKind, (pid: string) => string> = { summary: K.summarySigned, approval: K.finalApproval, meds: K.dischargeMeds };

const wardCode = (ward?: string) => (ward ?? "").replace(/^Ward\s+/i, "");
const shortPayer = (name: string) => name.replace(" Health Insurance", "").replace(" General Insurance", "").replace(" TPA", " TPA");

function buildCases(seed: DischargeCase[], patients: Patient[], kv: Record<string, unknown>, stages: Record<string, BaseStage>, started: Record<string, string>, dischargedAt: Record<string, string>): LiveCase[] {
  return seed.map((c) => {
    const p = patients.find((x) => x.id === c.patientId);
    const stage = stages[c.id] ?? c.stage;
    const name = p?.name ?? c.extra?.name ?? "Patient";
    const ward = p?.ward ?? c.extra?.ward;
    const bed = p?.bed ?? c.extra?.bed ?? "";
    const payer = p?.payer.name ?? c.extra?.payer ?? "";
    const selfPay = p ? p.payer.type === "self" : payer === "Self-pay";

    // Paperwork started during the demo: the usual three blockers (no insurer approval for self-pay).
    const seeds: BlockerSeed[] = c.blockers.length || stage !== "process" ? c.blockers : (["summary", ...(selfPay ? [] : ["approval"]), "meds"] as BlockerKind[]).map((kind) => ({ kind, since: started[c.id] ?? new Date().toISOString() }));

    let clearedLive = false;
    const blockers: LiveBlocker[] = seeds.map((b) => {
      const m = BLOCKER_META[b.kind];
      const shared = c.patientId ? kv[factKey[b.kind](c.patientId)] === true : false;
      if (shared && !b.done) clearedLive = true;
      const by = b.done ? b.doneBy : b.kind === "summary" ? p?.doctor : m.ownerLabel;
      return { kind: b.kind, since: b.since, done: !!b.done || shared, doneText: `${m.done}${by ? ` by ${by}` : ""}` };
    });
    const open = blockers.filter((b) => !b.done);
    const column: BoardColumn = stage === "process" ? (open.length ? "blocked" : "ready") : stage;
    return {
      id: c.id,
      patientId: c.patientId,
      name,
      meta: `${p?.age ?? c.extra?.age} ${p?.sex ?? c.extra?.sex}`,
      where: `${ward}, bed ${bed}`,
      bedId: `${wardCode(ward)}-${bed}`,
      payer: shortPayer(payer),
      diagnosis: p?.diagnosis ?? c.extra?.diagnosis,
      note: c.note,
      expected: c.expected,
      column,
      blockers,
      open,
      clearedLive,
      dischargedAt: dischargedAt[c.id] ?? c.dischargedAt,
    };
  });
}

const COLUMNS: { id: BoardColumn; label: string; hint: string; icon: LucideIcon; tone: Tone }[] = [
  { id: "planned", label: "Planned", hint: "Doctor yet to decide", icon: CalendarClock, tone: "neutral" },
  { id: "fit", label: "Medically fit", hint: "Doctor has decided", icon: Stethoscope, tone: "info" },
  { id: "blocked", label: "Blocked", hint: "Waiting on another team", icon: Hourglass, tone: "warning" },
  { id: "ready", label: "Ready", hint: "All paperwork done", icon: CircleCheck, tone: "success" },
  { id: "discharged", label: "Discharged", hint: "Today", icon: LogOut, tone: "neutral" },
];

/** Re-render every 30 s so waiting times tick. */
function useNow(ms = 30_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

const waitedMins = (since: string, now: number) => Math.max(0, Math.round((now - new Date(since).getTime()) / 60_000));

/* ----------------------------------------------------------------------------------------- */
/* Board                                                                                      */
/* ----------------------------------------------------------------------------------------- */

export function useDischargeBoard() {
  const seed = useQuery("caseworker:discharge", () => caseworkerApi.dischargeCases());
  const patients = usePatients();
  const kv = useDemo((s) => s.kv);
  const [stages, setStages] = useShared<Record<string, BaseStage>>("caseworker:stage", {});
  const [started, setStarted] = useShared<Record<string, string>>("caseworker:started", {});
  const [dischargedAt, setDischargedAt] = useShared<Record<string, string>>("caseworker:dischargedAt", {});
  const cases = useMemo(() => (seed ? buildCases(seed, patients, kv, stages, started, dischargedAt) : undefined), [seed, patients, kv, stages, started, dischargedAt]);
  return { cases, setStages, setStarted, setDischargedAt };
}

export function DischargeBoard() {
  const { cases, setStages, setStarted, setDischargedAt } = useDischargeBoard();
  const now = useNow();
  const [nudges, setNudges] = useShared<Record<string, string>>("caseworker:nudges", {});
  const [tracked, setTracked] = useShared<string[]>("caseworker:unblocked", []);
  const [flash, setFlash] = useState<string[]>([]);
  const [dragId, setDragId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<LiveCase | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor));

  // All blockers cleared for a patient → mission event, once per patient, and a short highlight.
  const trackedRef = useRef(tracked);
  trackedRef.current = tracked;
  useEffect(() => {
    if (!cases) return;
    const fresh = cases.filter((c) => c.column === "ready" && c.clearedLive && !trackedRef.current.includes(c.id));
    if (!fresh.length) return;
    setTracked((t) => [...t, ...fresh.map((c) => c.id)]);
    for (const c of fresh) {
      useGame.getState().track("discharge.unblocked");
      toast({ kind: "info", title: `${c.name} is ready for discharge`, body: "All blockers are cleared. Confirm the discharge when the family is ready." });
    }
    setFlash((f) => [...f, ...fresh.map((c) => c.id)]);
    const t = setTimeout(() => setFlash([]), 6000);
    return () => clearTimeout(t);
  }, [cases]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!cases) return <BoardSkeleton />;

  const byColumn = (col: BoardColumn) =>
    cases
      .filter((c) => c.column === col)
      .sort((a, b) => (col === "discharged" ? new Date(b.dischargedAt ?? 0).getTime() - new Date(a.dischargedAt ?? 0).getTime() : 0));

  const setStage = (c: LiveCase, stage: BaseStage) => {
    if (stage === "process") setStarted((s) => ({ ...s, [c.id]: s[c.id] ?? new Date().toISOString() }));
    setStages((s) => ({ ...s, [c.id]: stage }));
  };

  const markFit = (c: LiveCase) => {
    setStage(c, "fit");
    if (c.patientId) useDemo.getState().addTimeline(c.patientId, "Discharge board: marked medically fit, as decided by the doctor");
  };
  const startPaperwork = (c: LiveCase) => {
    setStage(c, "process");
    if (c.patientId) useDemo.getState().addTimeline(c.patientId, "Discharge paperwork started: summary, approval and medicines requested");
    toast({ kind: "info", title: "Discharge paperwork started", body: `${c.name} sits in Blocked until every team has finished its part.` });
  };

  const nudge = (c: LiveCase, kind: BlockerKind) => {
    const m = BLOCKER_META[kind];
    useDemo.getState().addTask({ toCohort: m.owner, text: m.nudge(c.name, c.where), patientId: c.patientId });
    setNudges((n) => ({ ...n, [`${c.id}:${kind}`]: new Date().toISOString() }));
    toast({ kind: "task", title: `Nudge sent to ${m.ownerLabel}`, body: `It is now in the ${m.ownerLabel} workspace under "From other teams".` });
  };

  const markCleared = (c: LiveCase, kind: BlockerKind) => {
    if (!c.patientId) return;
    const m = BLOCKER_META[kind];
    useDemo.getState().setKV(factKey[kind](c.patientId), true);
    useDemo.getState().addAudit({ action: "acknowledged", targetId: `${c.id}:${kind}`, target: `Discharge blocker · ${c.name}`, note: `${m.done}: confirmed with ${m.ownerLabel} by phone` });
    useDemo.getState().addTimeline(c.patientId, `${m.done} (confirmed with ${m.ownerLabel} by the care coordinator)`);
  };

  const discharge = (c: LiveCase) => {
    const d = useDemo.getState();
    if (c.patientId) {
      d.setKV(K.dischargeConfirmed(c.patientId), true);
      d.addTimeline(c.patientId, `Discharge confirmed. Bed ${c.bedId} sent for terminal cleaning`);
    }
    d.setKV(K.bedStatus(c.bedId), "cleaning");
    d.addTask({ toCohort: "support", text: `Clean bed ${c.bedId} after discharge: terminal cleaning checklist`, patientId: c.patientId });
    setDischargedAt((s) => ({ ...s, [c.id]: new Date().toISOString() }));
    setStages((s) => ({ ...s, [c.id]: "discharged" }));
    setConfirm(null);
    toast({ kind: "task", title: `${c.name} discharged`, body: `Bed ${c.bedId} is marked for cleaning and Support has the task.` });
  };

  const onDragStart = (e: DragStartEvent) => setDragId(String(e.active.id));
  const onDragEnd = (e: DragEndEvent) => {
    setDragId(null);
    const c = cases.find((x) => x.id === e.active.id);
    const target = e.over?.id as BoardColumn | undefined;
    if (!c || !target || target === c.column) return;
    if (target === "planned") return setStage(c, "planned");
    if (target === "fit") return markFit(c);
    if (target === "discharged") {
      if (c.column === "ready") return setConfirm(c);
      return toast({ kind: "hint", title: "Not ready for discharge yet", body: c.column === "blocked" ? `${c.open.length} blocker${c.open.length > 1 ? "s" : ""} still open for ${c.name}.` : "Discharge paperwork has not started for this patient." });
    }
    // Blocked or Ready: the column is set by the blockers, not by hand.
    if (c.column === "blocked" || c.column === "ready") {
      return toast({ kind: "hint", title: "This column is set by the blockers", body: target === "ready" ? `${c.name} moves to Ready by itself when the last blocker is cleared.` : `${c.name} has no open blockers.` });
    }
    startPaperwork(c);
  };

  const dragging = cases.find((c) => c.id === dragId);
  const blocked = byColumn("blocked");
  const ready = byColumn("ready");

  return (
    <>
      <Panel
        title="Discharge readiness board"
        description={
          <>
            Blocked and Ready are set by the blockers themselves: when another team finishes its part, the card moves on its own. Drag a card, or use its button, for the other steps.
          </>
        }
        action={
          <div className="hidden items-center gap-2 sm:flex">
            <StatusPill tone="warning" icon={Hourglass}>
              {blocked.length} blocked
            </StatusPill>
            <StatusPill tone="success">{ready.length} ready</StatusPill>
          </div>
        }
        flush
        data-testid="discharge-board"
      >
        <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => setDragId(null)}>
          <div className="scrollbar-thin overflow-x-auto">
            <LayoutGroup>
              <div className="grid min-w-[1120px] grid-cols-[1fr_1fr_1.28fr_1.28fr_1fr] gap-3 p-3 xl:min-w-0">
                {COLUMNS.map((col) => (
                  <Column key={col.id} col={col} count={byColumn(col.id).length} dragging={!!dragId}>
                    {byColumn(col.id).map((c) => (
                      <DischargeCard
                        key={c.id}
                        c={c}
                        now={now}
                        nudges={nudges}
                        flash={flash.includes(c.id)}
                        hidden={dragId === c.id}
                        onNudge={nudge}
                        onMarkCleared={markCleared}
                        onMarkFit={markFit}
                        onStart={startPaperwork}
                        onConfirm={setConfirm}
                      />
                    ))}
                    {byColumn(col.id).length === 0 && <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">No patients here</p>}
                  </Column>
                ))}
              </div>
            </LayoutGroup>
          </div>
          <DragOverlay dropAnimation={null}>{dragging && <CardFace c={dragging} now={now} nudges={nudges} overlay />}</DragOverlay>
        </DndContext>
        <p className="flex items-start gap-2 border-t border-border/70 bg-surface/50 px-4 py-2.5 text-xs leading-relaxed text-muted-foreground">
          <ShieldCheck aria-hidden className="mt-px size-3.5 shrink-0 text-brand" />
          <span>
            <span className="font-medium text-foreground">No points for discharging earlier.</span> Paperwork readiness is measured only after the doctor's decision that the patient is fit. When a patient goes home is always a clinical decision.
          </span>
        </p>
      </Panel>

      <Dialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm discharge of {confirm?.name}?</DialogTitle>
            <DialogDescription>All blockers are cleared. Confirming updates every workspace from the one shared record.</DialogDescription>
          </DialogHeader>
          {confirm && (
            <ul className="space-y-2.5 rounded-lg border border-border bg-surface/60 p-3 text-[13px]">
              {[
                { icon: BedDouble, text: <>Bed <span className="tabular font-medium">{confirm.bedId}</span> is marked for cleaning on the bed board</> },
                { icon: ClipboardList, text: <>Support gets the task: terminal cleaning checklist</> },
                { icon: DoorOpen, text: <>The discharge is added to the patient's timeline</> },
              ].map((r, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <r.icon aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
                  <span>{r.text}</span>
                </li>
              ))}
            </ul>
          )}
          <DialogFooter>
            <Button variant="ghost" size="lg" onClick={() => setConfirm(null)}>
              Cancel
            </Button>
            <Button size="lg" onClick={() => confirm && discharge(confirm)} data-testid="confirm-discharge-yes">
              <Check /> Confirm discharge
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* Column                                                                                     */
/* ----------------------------------------------------------------------------------------- */

function Column({ col, count, dragging, children }: { col: (typeof COLUMNS)[number]; count: number; dragging: boolean; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: col.id });
  const dot: Record<string, string> = { neutral: "text-muted-foreground", info: "text-info", warning: "text-warning", success: "text-success" };
  return (
    <section
      ref={setNodeRef}
      aria-label={`${col.label}: ${count}`}
      data-testid={`col-${col.id}`}
      className={cn("flex min-h-64 min-w-0 flex-col rounded-xl bg-surface/70 p-2 ring-1 ring-transparent transition-colors", dragging && "ring-border", isOver && "bg-brand-soft/50 ring-brand/40")}
    >
      <header className="flex items-center gap-1.5 px-1.5 pt-1 pb-2">
        <col.icon aria-hidden className={cn("size-3.5 shrink-0", dot[col.tone])} />
        <h3 className="truncate text-[13px] font-semibold">{col.label}</h3>
        <span className="tabular rounded-full bg-card px-1.5 text-[11px] font-medium text-muted-foreground ring-1 ring-border">{count}</span>
        <span className="ml-auto hidden truncate text-[11px] text-muted-foreground 2xl:inline">{col.hint}</span>
      </header>
      <div className="flex flex-1 flex-col gap-2">{children}</div>
    </section>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* Card                                                                                       */
/* ----------------------------------------------------------------------------------------- */

interface CardActions {
  onNudge?: (c: LiveCase, kind: BlockerKind) => void;
  onMarkCleared?: (c: LiveCase, kind: BlockerKind) => void;
  onMarkFit?: (c: LiveCase) => void;
  onStart?: (c: LiveCase) => void;
  onConfirm?: (c: LiveCase) => void;
}

function DischargeCard({ c, hidden, flash, ...rest }: { c: LiveCase; now: number; nudges: Record<string, string>; flash: boolean; hidden: boolean } & CardActions) {
  const draggable = c.column !== "discharged";
  const { attributes, listeners, setNodeRef } = useDraggable({ id: c.id, disabled: !draggable });
  return (
    <motion.div layout layoutId={c.id} transition={{ type: "spring", stiffness: 420, damping: 36 }} className={cn(hidden && "opacity-40")}>
      <div ref={setNodeRef}>
        <CardFace c={c} flash={flash} grip={draggable ? { ...attributes, ...listeners } : undefined} {...rest} />
      </div>
    </motion.div>
  );
}

function CardFace({ c, now, nudges, flash, overlay, grip, onNudge, onMarkCleared, onMarkFit, onStart, onConfirm }: { c: LiveCase; now: number; nudges: Record<string, string>; flash?: boolean; overlay?: boolean; grip?: Record<string, unknown> } & CardActions) {
  const showBlockers = c.column === "blocked" || c.column === "ready";
  return (
    <article
      data-testid={`case-${c.patientId ?? c.id}`}
      data-column={c.column}
      className={cn(
        "group/card relative rounded-lg border border-border bg-card p-2.5 shadow-[0_1px_2px_rgb(15_60_60/0.05)] transition-shadow",
        overlay && "rotate-1 cursor-grabbing shadow-lg ring-1 ring-brand/30",
        flash && "border-success/50 ring-2 ring-success/30",
        c.column === "discharged" && "bg-card/70",
      )}
    >
      {flash && <motion.span aria-hidden initial={{ opacity: 0.55, scale: 1 }} animate={{ opacity: 0, scale: 1.06 }} transition={{ duration: 1.1, repeat: 3 }} className="pointer-events-none absolute inset-0 rounded-lg ring-2 ring-success" />}

      <div className="flex items-start gap-1.5">
        <div className="min-w-0 flex-1">
          {c.patientId ? <PatientLink id={c.patientId} name={c.name} className="block max-w-full truncate text-[13px] leading-snug font-semibold" /> : <p className="truncate text-[13px] leading-snug font-semibold">{c.name}</p>}
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
            <span className="tabular">{c.meta}</span> · <span className="tabular font-medium text-foreground/75">{c.bedId}</span> · {c.payer}
          </p>
        </div>
        {grip && (
          <button type="button" aria-label={`Move ${c.name}`} title="Drag to move" className="-mt-0.5 -mr-1 grid size-6 shrink-0 cursor-grab touch-none place-items-center rounded-md text-muted-foreground/50 hover:bg-muted hover:text-foreground active:cursor-grabbing" {...grip}>
            <GripVertical className="size-3.5" />
          </button>
        )}
      </div>

      {c.diagnosis && <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-foreground/80">{c.diagnosis}</p>}

      {flash && (
        <StatusPill tone="success" className="mt-2">
          Just unblocked
        </StatusPill>
      )}

      {/* Planned / fit: where things stand and the next step */}
      {c.column === "planned" && (
        <>
          <p className="mt-2 text-[11px] leading-snug text-muted-foreground">{c.note}</p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
            {c.expected && <WaitChip>{c.expected}</WaitChip>}
            <Button size="xs" variant="ghost" className="-mr-1 text-muted-foreground" onClick={() => onMarkFit?.(c)} title="Record the doctor's decision that the patient is fit for discharge">
              Doctor says fit <ArrowRight />
            </Button>
          </div>
        </>
      )}
      {c.column === "fit" && (
        <>
          <p className="mt-2 text-[11px] leading-snug text-muted-foreground">{c.note}</p>
          <Button size="sm" variant="outline" className="mt-2 w-full" onClick={() => onStart?.(c)} data-testid="start-paperwork">
            Start paperwork
          </Button>
        </>
      )}

      {/* Blockers: one row per owning team */}
      {showBlockers && (
        <ul className="mt-2 space-y-1.5 border-t border-border/70 pt-2" aria-label="Blockers">
          {c.blockers.map((b) => {
            const m = BLOCKER_META[b.kind];
            const nudgedAt = nudges[`${c.id}:${b.kind}`];
            const mins = waitedMins(b.since, now);
            if (b.done)
              return (
                <li key={b.kind} data-testid="blocker-done" className="flex items-start gap-1.5 text-xs leading-snug text-muted-foreground">
                  <CircleCheck aria-hidden className="mt-px size-3.5 shrink-0 text-success" />
                  <span>{b.doneText}</span>
                </li>
              );
            return (
              <li key={b.kind} data-testid="blocker-open" className="rounded-md bg-warning-soft/60 px-2 py-1.5">
                <div className="flex items-start gap-1.5">
                  <CircleDashed aria-hidden className="mt-px size-3.5 shrink-0 text-warning" />
                  <p className="min-w-0 flex-1 text-xs leading-snug font-medium text-foreground">{m.open}</p>
                  {!overlay && c.patientId && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button type="button" aria-label={`More for ${m.open}`} className="-mt-0.5 -mr-1 grid size-5 shrink-0 place-items-center rounded text-muted-foreground hover:bg-card hover:text-foreground">
                          <EllipsisVertical className="size-3.5" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-64">
                        <DropdownMenuItem onClick={() => onMarkCleared?.(c, b.kind)}>
                          <Check /> Mark cleared (confirmed with {m.ownerLabel})
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
                <p className="mt-0.5 pl-5 text-[11px] leading-snug text-muted-foreground">
                  <ArrowRight aria-hidden className="mr-0.5 inline size-3 -translate-y-px text-foreground/70" />
                  <span className="font-medium text-foreground/80">{m.ownerLabel}</span> · <span className="tabular">waiting {fmtDuration(mins)}</span>
                </p>
                <div className="mt-1.5 pl-5">
                  {nudgedAt ? (
                    <span data-testid="nudged" className="inline-flex h-6 items-center gap-1 text-[11px] font-medium text-brand-strong">
                      <Check aria-hidden className="size-3" /> Nudged · {timeAgo(nudgedAt, new Date(now)).replace(" ago", "")}
                    </span>
                  ) : (
                    <Button size="xs" variant="outline" className="bg-card" onClick={() => onNudge?.(c, b.kind)} data-testid={`nudge-${b.kind}`}>
                      <BellRing /> Nudge {m.ownerLabel.toLowerCase()}
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {c.column === "ready" && (
        <Button size="sm" className="mt-2.5 w-full" onClick={() => onConfirm?.(c)} data-testid="confirm-discharge">
          <DoorOpen /> Confirm discharge
        </Button>
      )}

      {c.column === "discharged" && (
        <div className="mt-2 space-y-1 border-t border-border/70 pt-2 text-[11px] leading-snug text-muted-foreground">
          <p className="flex items-center gap-1.5 font-medium text-foreground/80">
            <LogOut aria-hidden className="size-3 text-success" /> Went home at {c.dischargedAt ? fmtTime(c.dischargedAt) : "—"}
          </p>
          <p>{c.patientId ? `Bed ${c.bedId} sent for cleaning` : c.note}</p>
        </div>
      )}
    </article>
  );
}

function BoardSkeleton() {
  return (
    <Panel title="Discharge readiness board" flush>
      <div className="grid grid-cols-5 gap-3 p-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-64 animate-pulse rounded-xl bg-muted/60" />
        ))}
      </div>
    </Panel>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* Side panel: where discharges are waiting, by team                                          */
/* ----------------------------------------------------------------------------------------- */

export function WaitingByTeam({ cases }: { cases: LiveCase[] }) {
  const now = useNow();
  const rows = (["summary", "approval", "meds"] as BlockerKind[]).map((kind) => {
    const open = cases.filter((c) => c.column === "blocked").flatMap((c) => c.open.filter((b) => b.kind === kind).map((b) => ({ c, b })));
    const longest = open.reduce((m, x) => Math.max(m, waitedMins(x.b.since, now)), 0);
    return { kind, open, longest };
  });
  const icons: Record<BlockerKind, LucideIcon> = { summary: Stethoscope, approval: ShieldCheck, meds: ClipboardList };
  return (
    <Panel title="Where discharges are waiting" description="Open blockers by the team that owns them. A nudge lands in that team's workspace." flush>
      <ul className="divide-y divide-border/70">
        {rows.map((r) => {
          const m = BLOCKER_META[r.kind];
          const I = icons[r.kind];
          return (
            <li key={r.kind} className="flex items-center gap-3 px-4 py-3">
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", r.open.length ? "bg-warning-soft text-warning" : "bg-success-soft text-success")}>
                <I aria-hidden className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium">{m.ownerLabel}</p>
                <p className="truncate text-xs text-muted-foreground">{r.open.length ? r.open.map((x) => x.c.name).join(", ") : "Nothing waiting"}</p>
              </div>
              {r.open.length ? (
                <div className="text-right">
                  <p className="tabular text-sm font-semibold">{r.open.length}</p>
                  <WaitChip tone={r.longest >= 45 ? "warning" : "neutral"}>longest {fmtDuration(r.longest)}</WaitChip>
                </div>
              ) : (
                <StatusPill tone="success">Clear</StatusPill>
              )}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
