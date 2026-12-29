"use client";

// FLOW-01, FLOW-02, FLOW-03: the live Flow Master board. ER queue on the left, the 200-bed
// floor plan in the middle, today's OT list on the right. Drag a waiting patient onto a bed
// (or select the patient, then click a bed); Vaidya highlights the best 3 beds with reasons
// and the bed manager confirms. Bed status is read through the shared K.bedStatus overrides,
// so a discharge confirmed by the case worker or a bed cleaned by Support shows up here.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors, type DragEndEvent, type DragStartEvent } from "@dnd-kit/core";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BedDouble, Check, Lock, LockOpen, LogOut, MousePointerClick, Scissors, Siren, Sparkles, TriangleAlert, User, X, type LucideIcon } from "lucide-react";
import { Avatar, Field, Panel, StatusPill, type Tone } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { FLOW_POINTS, TRIAGE, bedTypeLabel, type Bed, type BedStatus, type ErPatient, type FlowOtCase } from "@/data/operations";
import { useQuery } from "@/lib/adapters/hooks";
import { opsApi } from "@/lib/adapters/operations";
import { fmtTime, timeAgo } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { K } from "@/lib/store/keys";
import { cn } from "@/lib/utils";
import { BedBoard, BedLegend, TypeCounts } from "./bed-board";
import { aheadInTriage, applyLive, genderLabel, placementIssues, statusLabel, suggestBeds, triageOrder, type PlacedPatient } from "./logic";
import { DragChip, ErCard, OtCard, ReasonChips, SuggestionList, TriagePill, WaitClock } from "./queues";
import { FlowScoreStrip, type FlowStats } from "./scoring";

const EMPTY_PLACED: Record<string, PlacedPatient> = {};
const EMPTY_SINCE: Record<string, string> = {};
const ZERO_STATS: FlowStats = { points: 0, placements: 0, right: 0 };

const OVERRIDE_REASONS = ["No bed of the right type is ready", "Treating consultant asked for this bed", "Temporary placement until a bed is cleaned", "Family request"];

export const statusTone: Record<BedStatus, Tone> = { occupied: "neutral", discharge: "warning", cleaning: "info", ready: "success", held: "brand" };
export const statusIcon: Record<BedStatus, LucideIcon> = { occupied: User, discharge: LogOut, cleaning: Sparkles, ready: Check, held: Lock };

type Notice = { kind: "triage"; patient: ErPatient; ahead: ErPatient } | { kind: "mismatch"; patient: ErPatient; bed: Bed; issues: string[] };

export function LiveBoard() {
  const board = useQuery("ops:board", () => opsApi.board());
  const er = useQuery("ops:er", () => opsApi.erQueue());
  const ot = useQuery("ops:ot", () => opsApi.otList());
  const baseline = useQuery("ops:baseline", () => opsApi.baseline());

  const kv = useDemo((s) => s.kv);
  const [placed, setPlaced] = useShared<Record<string, PlacedPatient>>("ops:placed", EMPTY_PLACED);
  const [holdsRaw, setHolds] = useShared<Record<string, string> | null>("ops:holds", null);
  const [since, setSince] = useShared<Record<string, string>>("ops:since", EMPTY_SINCE);
  const [stats, setStats] = useShared<FlowStats>("ops:stats", ZERO_STATS);

  const [sel, setSel] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [pending, setPending] = useState<{ patientId: string; bedId: string; reason?: string } | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [reason, setReason] = useState(OVERRIDE_REASONS[0]);
  const [pop, setPop] = useState<{ bedId: string; el: HTMLElement } | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const focusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const holds = useMemo(() => holdsRaw ?? board?.seedHolds ?? {}, [holdsRaw, board]);
  const unitMap = useMemo(() => new Map((board?.units ?? []).map((u) => [u.code, u])), [board]);

  const holdLabels = useMemo(() => {
    const m: Record<string, string> = {};
    for (const c of ot ?? []) {
      const bedId = holds[c.id];
      if (bedId) m[bedId] = `${c.procedure.split(/[,(]/)[0].trim()} · ${c.patientName} · ${c.theatre}, ${fmtTime(c.time)}`;
    }
    return m;
  }, [holds, ot]);

  const beds = useMemo(() => (board ? applyLive(board.beds, kv, placed, holdLabels, since) : []), [board, kv, placed, holdLabels, since]);
  const bedById = useMemo(() => new Map(beds.map((b) => [b.id, b])), [beds]);

  const queue = useMemo(() => {
    const gone = new Set(Object.values(placed).map((p) => p.erId));
    return triageOrder((er ?? []).filter((p) => !gone.has(p.id)), (p) => -new Date(p.arrivedAt).getTime());
  }, [er, placed]);

  const active = dragging ?? sel;
  const activePatient = queue.find((p) => p.id === active);
  const suggestions = useMemo(() => (activePatient ? suggestBeds(beds, unitMap, activePatient) : []), [activePatient, beds, unitMap]);
  const suggested = useMemo(() => Object.fromEntries(suggestions.map((s, i) => [s.bed.id, i + 1])), [suggestions]);
  const ahead = activePatient ? aheadInTriage(queue, activePatient) : undefined;

  const flash = useCallback((bedId: string) => {
    setFocus(bedId);
    document.querySelector(`[data-testid="live-board"] [data-bed="${bedId}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    if (focusTimer.current) clearTimeout(focusTimer.current);
    focusTimer.current = setTimeout(() => setFocus(null), 3200);
  }, []);
  useEffect(() => () => void (focusTimer.current && clearTimeout(focusTimer.current)), []);

  // Everything the stable callbacks below need, without re-creating them on every render.
  const live = useRef({ queue, bedById, unitMap, sel });
  live.current = { queue, bedById, unitMap, sel };

  const tryPlace = useCallback((patientId: string, bedId: string) => {
    const { queue, bedById, unitMap } = live.current;
    const p = queue.find((q) => q.id === patientId);
    const bed = bedById.get(bedId);
    if (!p || !bed) return;
    if (bed.status !== "ready") {
      toast({ kind: "info", title: `${bed.id} cannot take a patient`, body: bed.status === "held" ? `It is held for a post-op patient (${bed.heldFor}).` : bed.status === "cleaning" ? "Housekeeping is still cleaning it." : "It is occupied. Choose a bed marked Ready." });
      return;
    }
    const first = aheadInTriage(queue, p);
    if (first) return setNotice({ kind: "triage", patient: p, ahead: first });
    const issues = placementIssues(bed, unitMap.get(bed.unit)!, p);
    if (issues.length) {
      setReason(OVERRIDE_REASONS[0]);
      return setNotice({ kind: "mismatch", patient: p, bed, issues });
    }
    setPending({ patientId, bedId });
  }, []);

  const onBedPick = useCallback(
    (bedId: string, el: HTMLElement) => {
      if (live.current.sel) tryPlace(live.current.sel, bedId);
      else setPop({ bedId, el });
    },
    [tryPlace],
  );

  const onSelect = useCallback((id: string) => {
    setPending(null);
    setPop(null);
    setSel((cur) => (cur === id ? null : id));
  }, []);

  const onDragStart = (e: DragStartEvent) => {
    setPop(null);
    setPending(null);
    setDragging(String(e.active.id));
    setSel(String(e.active.id));
  };
  const onDragEnd = (e: DragEndEvent) => {
    setDragging(null);
    if (e.over) tryPlace(String(e.active.id), String(e.over.id));
  };

  const setStatus = (bedId: string, status: BedStatus) => {
    useDemo.getState().setKV(K.bedStatus(bedId), status);
    setSince({ ...(useDemo.getState().kv["ops:since"] as Record<string, string> | undefined), [bedId]: new Date().toISOString() });
  };

  /* -- FLOW-03: the bed manager confirms -------------------------------------------------- */
  const confirm = () => {
    if (!pending) return;
    const p = queue.find((q) => q.id === pending.patientId);
    const bed = bedById.get(pending.bedId);
    if (!p || !bed) return setPending(null);
    const right = !pending.reason;
    const waitedMins = (Date.now() - new Date(p.arrivedAt).getTime()) / 60_000;
    const underTarget = waitedMins <= TRIAGE[p.triage].targetMins;
    setStatus(bed.id, "occupied");
    setPlaced({ ...placed, [bed.id]: { erId: p.id, name: p.name, initials: p.name.split(" ").map((w) => w[0]).join("").slice(0, 2), age: p.age, sex: p.sex, team: p.team, triage: p.triage, at: new Date().toISOString() } });
    useDemo.getState().addAudit({
      action: right ? "approved" : "overridden",
      targetId: `bed-suggest-${p.id}`,
      target: `Bed suggestion · ${p.name}`,
      note: right ? `Placed in ${bed.id} (${bedTypeLabel(bed.type)}) from the ER queue.` : `Placed in ${bed.id} (${bedTypeLabel(bed.type)}) against the suggestion. Reason: ${pending.reason}.`,
    });
    const gained = right ? FLOW_POINTS.rightBed + (underTarget ? FLOW_POINTS.underTarget : 0) : 0;
    setStats({ points: stats.points + gained, placements: stats.placements + 1, right: stats.right + (right ? 1 : 0) });
    if (right) {
      useGame.getState().track("flow.rightBed");
      useGame.getState().award("careAction", `Right bed first time · ${p.name}`, { refId: `flow-place-${p.id}`, once: true });
    } else {
      toast({ kind: "info", title: `${p.name} placed in ${bed.id}`, body: "Placed with a reason. This does not count as right bed first time." });
    }
    setPending(null);
    setSel(null);
    flash(bed.id);
  };

  /* -- FLOW-02: hold a post-op bed -------------------------------------------------------- */
  const holdFor = useCallback(
    (c: FlowOtCase, bedId?: string) => {
      const { bedById, unitMap } = live.current;
      const pick = bedId ?? suggestBeds([...bedById.values()], unitMap, { id: c.id, name: c.patientName, age: c.age, sex: c.sex, needs: c.postOp.type, team: c.team }, 1)[0]?.bed.id;
      if (!pick) {
        toast({ kind: "info", title: `No ${bedTypeLabel(c.postOp.type)} bed is ready to hold`, body: "Check the beds being cleaned, or nudge the discharges on the Forecast tab." });
        return;
      }
      useDemo.getState().setKV(K.bedStatus(pick), "held");
      const st = useDemo.getState();
      st.setKV("ops:since", { ...(st.kv["ops:since"] as Record<string, string> | undefined), [pick]: new Date().toISOString() });
      st.setKV("ops:holds", { ...((st.kv["ops:holds"] as Record<string, string> | null | undefined) ?? board?.seedHolds), [c.id]: pick });
      const cur = (st.kv["ops:stats"] as FlowStats | undefined) ?? ZERO_STATS;
      st.setKV("ops:stats", { ...cur, points: cur.points + FLOW_POINTS.held });
      st.addAudit({ action: "approved", targetId: `bed-hold-${c.id}`, target: `Post-op bed hold · ${c.patientName}`, note: `${pick} held for ${c.procedure} (${c.theatre}, ${fmtTime(c.time)}).` });
      useGame.getState().track("flow.held");
      useGame.getState().award("careAction", `Post-op bed held · ${c.patientName}`, { refId: `flow-hold-${c.id}`, once: true });
      flash(pick);
    },
    [board, flash],
  );

  const releaseHold = (bedId: string) => {
    setStatus(bedId, "ready");
    setHolds(Object.fromEntries(Object.entries(holds).filter(([, b]) => b !== bedId)));
    toast({ kind: "info", title: `${bedId} released`, body: "The bed is ready again and can take a patient." });
  };

  if (!board || !er || !ot || !baseline) return <div className="h-[34rem] animate-pulse rounded-xl border border-border bg-card" />;

  const needsHold = ot.filter((c) => !c.postOp.ownBed);
  const heldOf = (c: FlowOtCase) => (holds[c.id] && bedById.get(holds[c.id])?.status === "held" ? holds[c.id] : undefined);
  const heldCount = needsHold.filter(heldOf).length;
  const pendingPatient = pending ? queue.find((q) => q.id === pending.patientId) : undefined;
  const pendingBed = pending ? bedById.get(pending.bedId) : undefined;
  const pendingSuggestion = pending ? suggestions.find((s) => s.bed.id === pending.bedId) : undefined;
  const popBed = pop ? bedById.get(pop.bedId) : undefined;

  return (
    <div className="space-y-3" data-testid="live-board">
      <FlowScoreStrip stats={stats} baseline={baseline} held={heldCount} needsHold={needsHold.length} longestWaitSince={queue.length ? queue.reduce((a, b) => (a.arrivedAt < b.arrivedAt ? a : b)).arrivedAt : undefined} />

      <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => setDragging(null)}>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[268px_minmax(0,1fr)_268px]">
          {/* ER queue */}
          <div className="relative min-h-0 xl:order-1">
            <Panel
              flush
              className="flex max-h-[23rem] flex-col xl:absolute xl:inset-0 xl:max-h-none"
              data-testid="er-queue"
              title={
                <span className="flex items-center gap-2">
                  <Siren aria-hidden className="size-4 text-danger" />
                  ER waiting for a bed
                  <span className="tabular rounded-full bg-muted px-1.5 text-[11px] font-semibold text-muted-foreground">{queue.length}</span>
                </span>
              }
            >
              <p className="flex items-start gap-1.5 border-b border-border/70 bg-muted/50 px-3 py-1.5 text-[11px] leading-snug text-muted-foreground" data-testid="triage-lock">
                <Lock aria-hidden className="mt-px size-3 shrink-0" />
                <span>
                  Triage order. <span className="font-medium text-foreground/80">Clinical priority always comes first</span>: the game cannot reorder this queue.
                </span>
              </p>
              <ul className="scrollbar-thin min-h-0 flex-1 space-y-2 overflow-y-auto p-2.5">
                <AnimatePresence initial={false}>
                  {queue.map((p, i) => (
                    <motion.li key={p.id} layout="position" exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.22 }}>
                      <ErCard p={p} position={i + 1} selected={sel === p.id} onSelect={onSelect} wait={<WaitClock since={p.arrivedAt} targetMins={TRIAGE[p.triage].targetMins} />}>
                        {sel === p.id && !dragging && (
                          <SuggestionList
                            suggestions={suggestions}
                            pendingBedId={pending?.bedId}
                            onChoose={(bedId) => tryPlace(p.id, bedId)}
                            needs={bedTypeLabel(p.needs)}
                            blockedBy={ahead ? `${ahead.name} (${TRIAGE[ahead.triage].label}) is waiting for the same type of bed and must be placed first.` : undefined}
                          />
                        )}
                      </ErCard>
                    </motion.li>
                  ))}
                </AnimatePresence>
                {queue.length === 0 && (
                  <li className="flex flex-col items-center px-4 py-10 text-center">
                    <span className="grid size-9 place-items-center rounded-full bg-success-soft text-success">
                      <Check aria-hidden className="size-4" />
                    </span>
                    <p className="mt-2 text-[13px] font-medium">No one is waiting for a bed</p>
                    <p className="mt-0.5 text-[11.5px] text-muted-foreground">New ER admissions appear here in triage order.</p>
                  </li>
                )}
              </ul>
              <p className="flex items-center gap-1.5 border-t border-border/70 px-3 py-1.5 text-[11px] text-muted-foreground">
                <MousePointerClick aria-hidden className="size-3 shrink-0" />
                Drag a patient onto a bed, or select the patient and click a bed.
              </p>
            </Panel>
          </div>

          {/* Board */}
          <Panel flush className="md:col-span-2 xl:order-2 xl:col-span-1" data-testid="board-panel">
            <header className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-border/70 px-3 py-2">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <BedDouble aria-hidden className="size-4 text-brand" />
                Bed board
                <span className="tabular font-normal text-muted-foreground">· {beds.length} beds</span>
              </h2>
              <BedLegend className="ml-auto" />
            </header>
            <TypeCounts beds={beds} highlight={activePatient?.needs} />
            <div className="p-2.5">
              <BedBoard beds={beds} units={board.units} suggested={suggested} choosing={!!activePatient} pendingBedId={pending?.bedId} focusBedId={focus} onBedPick={onBedPick} roomNotes={{ er: `${queue.length} waiting`, ot: `${ot.length} cases today` }} />
            </div>
          </Panel>

          {/* OT list */}
          <div className="relative min-h-0 xl:order-3">
            <Panel
              flush
              className="flex max-h-[23rem] flex-col xl:absolute xl:inset-0 xl:max-h-none"
              data-testid="ot-list"
              title={
                <span className="flex items-center gap-2">
                  <Scissors aria-hidden className="size-4 text-brand" />
                  Today's OT list
                </span>
              }
              action={
                <StatusPill tone={heldCount === needsHold.length ? "success" : "warning"} icon={Lock}>
                  {heldCount} of {needsHold.length} held
                </StatusPill>
              }
            >
              <ul className="scrollbar-thin min-h-0 flex-1 space-y-2 overflow-y-auto p-2.5">
                {ot.map((c) => (
                  <OtCard key={c.id} c={c} heldBed={heldOf(c)} onShowBed={flash} onHold={holdFor} />
                ))}
              </ul>
            </Panel>
          </div>
        </div>

        <DragOverlay dropAnimation={null}>{dragging && activePatient ? <DragChip p={activePatient} /> : null}</DragOverlay>
      </DndContext>

      {/* Confirm placement dock */}
      <AnimatePresence>
        {pending && pendingPatient && pendingBed && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ duration: 0.2 }} className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 lg:pl-60" data-testid="confirm-dock">
            <div className="pointer-events-auto flex max-w-3xl flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-brand/40 bg-popover px-4 py-3 shadow-[0_12px_40px_-8px_rgb(0_0_0/0.28)]">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                <Sparkles aria-hidden className="size-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-1.5 text-sm font-semibold">
                  <TriagePill triage={pendingPatient.triage} short />
                  {pendingPatient.name}
                  <ArrowRight aria-hidden className="size-3.5 text-muted-foreground" />
                  <span className="tabular">{pendingBed.id}</span>
                  <span className="font-normal text-muted-foreground">
                    {unitMap.get(pendingBed.unit)?.name} · {bedTypeLabel(pendingBed.type)}
                  </span>
                </p>
                {pending.reason ? (
                  <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-warning">
                    <TriangleAlert aria-hidden className="size-3" /> Not the suggested bed type. Reason: {pending.reason}
                  </p>
                ) : pendingSuggestion ? (
                  <ReasonChips reasons={pendingSuggestion.reasons} className="mt-1" />
                ) : (
                  <p className="mt-1 text-[11.5px] text-muted-foreground">Right bed type, not one of Vaidya's top 3.</p>
                )}
              </div>
              <div className="ml-auto flex items-center gap-2">
                <Button variant="outline" size="lg" onClick={() => setPending(null)}>
                  Cancel
                </Button>
                <Button size="lg" onClick={confirm} data-testid="confirm-placement">
                  <Check /> Confirm placement
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bed details */}
      <Popover open={!!pop && !!popBed} onOpenChange={(o) => !o && setPop(null)}>
        {pop && <PopoverAnchor virtualRef={{ current: pop.el }} />}
        <PopoverContent side="right" align="start" sideOffset={8} className="w-72 gap-0 p-0" data-testid="bed-popover" onOpenAutoFocus={(e) => e.preventDefault()}>
          {popBed && (
            <BedDetails
              bed={popBed}
              unitName={unitMap.get(popBed.unit)?.name ?? ""}
              gender={unitMap.get(popBed.unit) ? genderLabel(unitMap.get(popBed.unit)!) : ""}
              onClose={() => setPop(null)}
              onMarkReady={() => {
                setStatus(popBed.id, "ready");
                toast({ kind: "info", title: `${popBed.id} is ready`, body: "Cleaning checklist confirmed. The bed can take a patient." });
                setPop(null);
              }}
              onHold={() => {
                const c = needsHold.find((x) => !heldOf(x) && x.postOp.type === popBed.type);
                if (c) holdFor(c, popBed.id);
                else {
                  setStatus(popBed.id, "held");
                  toast({ kind: "info", title: `${popBed.id} held`, body: "Held by the bed manager for a post-op patient." });
                }
                setPop(null);
              }}
              onRelease={() => {
                releaseHold(popBed.id);
                setPop(null);
              }}
              onVacated={() => {
                setStatus(popBed.id, "cleaning");
                useDemo.getState().addTask({ toCohort: "support", text: `Clean bed ${popBed.id} (${unitMap.get(popBed.unit)?.name}). Patient has left; cleaning checklist needed before the bed is marked ready.`, patientId: popBed.occupant?.patientId });
                toast({ kind: "info", title: `${popBed.id} sent for cleaning`, body: "A bed-cleaning task was sent to Support." });
                setPop(null);
              }}
            />
          )}
        </PopoverContent>
      </Popover>

      {/* Triage and wrong-bed notices */}
      <Dialog open={!!notice} onOpenChange={(o) => !o && setNotice(null)}>
        <DialogContent className="sm:max-w-md" data-testid={notice ? `notice-${notice.kind}` : undefined}>
          {notice?.kind === "triage" && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Lock aria-hidden className="size-4 text-danger" /> Clinical priority comes first
                </DialogTitle>
                <DialogDescription>
                  {notice.patient.name} ({TRIAGE[notice.patient.triage].label}) cannot be placed yet. {notice.ahead.name} ({TRIAGE[notice.ahead.triage].label}) is still waiting for {bedTypeLabel(notice.ahead.needs)} bed.
                </DialogDescription>
              </DialogHeader>
              <p className="rounded-lg bg-muted px-3 py-2 text-xs leading-relaxed text-muted-foreground">ER triage order is set by the clinical team. Flow Master never lets a lower-priority patient jump ahead of a higher-priority patient who needs the same type of bed.</p>
              <DialogFooter>
                <Button variant="outline" size="lg" onClick={() => setNotice(null)}>
                  Close
                </Button>
                <Button
                  size="lg"
                  onClick={() => {
                    setSel(notice.ahead.id);
                    setPending(null);
                    setNotice(null);
                  }}
                >
                  Place {notice.ahead.name} first
                </Button>
              </DialogFooter>
            </>
          )}
          {notice?.kind === "mismatch" && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <TriangleAlert aria-hidden className="size-4 text-warning" /> This is not the right bed
                </DialogTitle>
                <DialogDescription>Placing here is likely to need a transfer within 24 hours.</DialogDescription>
              </DialogHeader>
              <ul className="space-y-1.5">
                {notice.issues.map((t) => (
                  <li key={t} className="flex items-start gap-2 rounded-lg bg-warning-soft px-3 py-2 text-[13px] leading-snug text-warning">
                    <TriangleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                    {t}
                  </li>
                ))}
              </ul>
              <fieldset>
                <legend className="mb-1.5 text-xs font-medium text-muted-foreground">Reason, if you still place here (recorded in the audit trail)</legend>
                <div className="grid gap-1.5">
                  {OVERRIDE_REASONS.map((r) => (
                    <label key={r} className={cn("flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-[13px] transition-colors", reason === r ? "border-brand bg-brand-soft/50" : "border-border hover:bg-muted/60")}>
                      <input type="radio" name="override-reason" className="accent-[var(--brand)]" checked={reason === r} onChange={() => setReason(r)} />
                      {r}
                    </label>
                  ))}
                </div>
              </fieldset>
              <DialogFooter>
                <Button variant="outline" size="lg" onClick={() => setNotice(null)}>
                  Cancel
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  data-testid="place-anyway"
                  onClick={() => {
                    setPending({ patientId: notice.patient.id, bedId: notice.bed.id, reason });
                    setNotice(null);
                  }}
                >
                  Place anyway with reason
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* Bed popover                                                                                */
/* ----------------------------------------------------------------------------------------- */

function BedDetails({ bed, unitName, gender, onClose, onMarkReady, onHold, onRelease, onVacated }: { bed: Bed; unitName: string; gender: string; onClose: () => void; onMarkReady: () => void; onHold: () => void; onRelease: () => void; onVacated: () => void }) {
  const o = bed.occupant;
  return (
    <div>
      <div className="flex items-start gap-2 border-b border-border/70 px-3 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="flex items-baseline gap-2">
            <span className="tabular text-base leading-tight font-semibold">{bed.id}</span>
            <span className="truncate text-xs text-muted-foreground">
              {unitName} · {bedTypeLabel(bed.type)}
            </span>
          </p>
          <StatusPill tone={statusTone[bed.status]} icon={statusIcon[bed.status]} className="mt-1.5">
            {statusLabel(bed.status)}
          </StatusPill>
        </div>
        <Button variant="ghost" size="icon-xs" onClick={onClose} aria-label="Close">
          <X />
        </Button>
      </div>
      <div className="space-y-2.5 px-3 py-2.5">
        {o ? (
          <div className="flex items-center gap-2.5">
            <Avatar name={o.name ?? o.initials.split("").join(" ")} size="sm" />
            <div className="min-w-0">
              {o.patientId ? <PatientLink id={o.patientId} name={o.name} className="text-[13px] font-semibold" /> : <p className="text-[13px] font-semibold">{o.name ?? `${o.initials[0]}. ${o.initials[1]}.`}</p>}
              <p className="tabular truncate text-[11.5px] text-muted-foreground">
                {o.age} {o.sex} · {o.team}
                {o.triage ? " · from ER today" : ""}
              </p>
            </div>
          </div>
        ) : bed.status === "occupied" || bed.status === "discharge" ? (
          <p className="text-xs text-muted-foreground">Patient details are with the ward.</p>
        ) : null}
        {bed.heldFor && (
          <p className="flex items-start gap-1.5 rounded-lg bg-brand-soft/70 px-2.5 py-1.5 text-xs leading-snug text-brand-strong">
            <Lock aria-hidden className="mt-0.5 size-3 shrink-0" />
            <span>
              Held for: <span className="font-medium">{bed.heldFor}</span>
            </span>
          </p>
        )}
        {bed.waitingOn && (
          <p className="flex items-start gap-1.5 rounded-lg bg-warning-soft px-2.5 py-1.5 text-xs leading-snug text-warning">
            <LogOut aria-hidden className="mt-0.5 size-3 shrink-0" />
            <span>
              Doctor has decided. Waiting on: <span className="font-medium">{bed.waitingOn}</span>
            </span>
          </p>
        )}
        <dl className="grid grid-cols-2 gap-x-3 gap-y-2">
          <Field label="Since">
            <span className="text-[13px]">{bed.since ? timeAgo(bed.since) : "Updated today"}</span>
          </Field>
          <Field label="Ward rule">
            <span className="text-[13px]">{gender}</span>
          </Field>
        </dl>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-border/70 bg-muted/40 px-3 py-2.5">
        {bed.status === "cleaning" && (
          <Button size="sm" onClick={onMarkReady} data-testid="mark-ready">
            <Check /> Mark ready
          </Button>
        )}
        {bed.status === "ready" && (
          <Button size="sm" onClick={onHold} data-testid="hold-post-op">
            <Lock /> Hold for post-op
          </Button>
        )}
        {bed.status === "held" && (
          <Button size="sm" variant="outline" onClick={onRelease} data-testid="release-hold">
            <LockOpen /> Release hold
          </Button>
        )}
        {bed.status === "discharge" && (
          <Button size="sm" variant="outline" onClick={onVacated} data-testid="send-cleaning">
            <Sparkles /> Patient has left: send for cleaning
          </Button>
        )}
        {bed.status === "ready" && <p className="w-full text-[11px] leading-snug text-muted-foreground">To place a patient, select them in the ER queue first.</p>}
        {bed.status === "occupied" && <p className="text-[11px] leading-snug text-muted-foreground">The bed frees up only after the doctor decides on discharge.</p>}
      </div>
    </div>
  );
}
