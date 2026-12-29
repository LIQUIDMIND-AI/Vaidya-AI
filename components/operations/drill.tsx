"use client";

// FLOW-05: drill mode. "Friday evening surge" (5 minutes, 15 arrivals) and "Mass casualty" run
// on a separate training copy of the board. Arrivals appear in triage order, beds free up as
// discharges and cleaning complete, and a score card is shown at the end.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, ArrowRight, BedDouble, CircleStop, GraduationCap, Lock, Pause, Play, RotateCcw, ShieldCheck, Siren, Timer, Trophy, Users } from "lucide-react";
import { Illustrative, Panel, Ring, StatusPill } from "@/components/kit";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { TRIAGE, bedTypeLabel, type DrillScenario, type Triage } from "@/data/operations";
import { useQuery } from "@/lib/adapters/hooks";
import { opsApi } from "@/lib/adapters/operations";
import { clock } from "@/lib/format";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";
import { BedBoard, BedLegend, TypeCounts } from "./bed-board";
import { DRILL_TARGET, scoreDrill, useDrill, type DrillArrival } from "./drill-store";
import { aheadInTriage, placementIssues, suggestBeds } from "./logic";
import { DragChip, ErCard, SuggestionList, TriagePill, triageTone } from "./queues";

const SPEEDS = [1, 2, 5] as const;

function simClock(startHour: number, elapsed: number) {
  const mins = startHour * 60 + Math.floor(elapsed);
  const h = Math.floor(mins / 60) % 24;
  return `${h % 12 || 12}:${String(mins % 60).padStart(2, "0")} ${h >= 12 ? "pm" : "am"}`;
}

export function Drill() {
  const status = useDrill((s) => s.status);
  const board = useQuery("ops:board", () => opsApi.board());
  const scenarios = useQuery("ops:drills", () => opsApi.drillScenarios());

  // Run the clock. Only small clock components read the elapsed time.
  useEffect(() => {
    if (status !== "running") return;
    let last = performance.now();
    const t = setInterval(() => {
      const now = performance.now();
      useDrill.getState().tick((now - last) / 1000);
      last = now;
    }, 200);
    return () => clearInterval(t);
  }, [status]);

  // FLOW-05: finishing a drill counts once towards the Drill Ready badge.
  const counted = useRef(false);
  useEffect(() => {
    if (status === "running") counted.current = false;
    if (status === "done" && !counted.current) {
      counted.current = true;
      useGame.getState().track("drill.completed");
    }
  }, [status]);

  if (!board || !scenarios) return <div className="h-96 animate-pulse rounded-xl border border-border bg-card" />;
  if (status === "idle") return <ScenarioPicker scenarios={scenarios} onStart={(s) => useDrill.getState().start(s, board.beds, board.units)} />;
  if (status === "done") return <ScoreCard onAgain={(s) => useDrill.getState().start(s, board.beds, board.units)} />;
  return <DrillPlay />;
}

/* ----------------------------------------------------------------------------------------- */
/* Scenario picker                                                                            */
/* ----------------------------------------------------------------------------------------- */

function ScenarioPicker({ scenarios, onStart }: { scenarios: DrillScenario[]; onStart: (s: DrillScenario) => void }) {
  return (
    <div className="space-y-3" data-testid="drill-picker">
      <div className="flex items-start gap-3 rounded-xl border border-info/30 bg-info-soft/60 px-4 py-3">
        <GraduationCap aria-hidden className="mt-0.5 size-5 shrink-0 text-info" />
        <div>
          <p className="text-sm font-semibold">Drill mode is a training copy</p>
          <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">The drill runs on its own copy of the 200-bed board with simulated patients. Nothing you do here changes a real bed, the live ER queue or the OT list.</p>
        </div>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {scenarios.map((s) => (
          <Panel key={s.id} data-testid={`scenario-${s.id}`} className="flex flex-col" bodyClassName="flex flex-1 flex-col">
            <div className="flex items-start gap-3">
              <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", s.difficulty === "Hard" ? "bg-danger-soft text-danger" : "bg-brand-soft text-brand")}>{s.difficulty === "Hard" ? <Siren aria-hidden className="size-5" /> : <Activity aria-hidden className="size-5" />}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold">{s.name}</h3>
                  <StatusPill tone={s.difficulty === "Hard" ? "danger" : "brand"} icon={null}>
                    {s.difficulty}
                  </StatusPill>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{s.blurb}</p>
              </div>
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-2">
              {[
                { icon: Timer, label: "Length", value: `${Math.round(s.durationSec / 60)} minutes` },
                { icon: Users, label: "Arrivals", value: `${s.arrivals} patients` },
                { icon: Siren, label: "Red triage", value: `${s.triageMix.red} patients` },
              ].map((f) => (
                <div key={f.label} className="rounded-lg border border-border bg-surface/60 px-3 py-2">
                  <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                    <f.icon aria-hidden className="size-3" />
                    {f.label}
                  </dt>
                  <dd className="tabular mt-0.5 text-[13px] font-semibold">{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-auto flex items-center gap-3 pt-4">
              <Button size="lg" onClick={() => onStart(s)} data-testid={`start-${s.id}`}>
                <Play /> Start drill
              </Button>
              <p className="text-xs text-muted-foreground">Speed can be set to 1×, 2× or 5× while it runs.</p>
            </div>
          </Panel>
        ))}
      </div>
      <Panel title="How a drill is scored" description="The same rules as the live game. No points for speed alone.">
        <ul className="grid gap-x-6 gap-y-2 text-[13px] leading-relaxed text-muted-foreground md:grid-cols-2">
          <li className="flex gap-2">
            <BedDouble aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
            <span>
              <span className="font-medium text-foreground">+20</span> for each patient placed in the right bed first time; +5 if the bed type is wrong.
            </span>
          </li>
          <li className="flex gap-2">
            <Timer aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
            <span>
              <span className="font-medium text-foreground">+10</span> when the bed wait is within the target for that triage category (Red {DRILL_TARGET.red}, Yellow {DRILL_TARGET.yellow}, Green {DRILL_TARGET.green} simulated minutes).
            </span>
          </li>
          <li className="flex gap-2">
            <Lock aria-hidden className="mt-0.5 size-4 shrink-0 text-danger" />
            <span>
              <span className="font-medium text-foreground">Triage order is locked.</span> A lower-priority patient cannot take a bed that a higher-priority patient is waiting for.
            </span>
          </li>
          <li className="flex gap-2">
            <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-danger" />
            <span>
              <span className="font-medium text-foreground">Post-op beds stay held.</span> Beds held for today's OT cases cannot be given away, even in a surge.
            </span>
          </li>
        </ul>
      </Panel>
    </div>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* Running drill                                                                              */
/* ----------------------------------------------------------------------------------------- */

function DrillClock() {
  const secs = useDrill((s) => Math.floor(s.elapsed));
  const scenario = useDrill((s) => s.scenario);
  if (!scenario) return null;
  const left = scenario.durationSec - secs;
  return (
    <div className="flex items-center gap-3" data-testid="drill-clock">
      <div>
        <p className="text-[10.5px] font-medium tracking-wide text-muted-foreground uppercase">Time left</p>
        <p className={cn("tabular text-2xl leading-none font-semibold", left <= 30 && "text-danger")}>{clock(left)}</p>
      </div>
      <div className="hidden w-40 sm:block">
        <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Drill progress" aria-valuemin={0} aria-valuemax={scenario.durationSec} aria-valuenow={secs}>
          <div className="h-full rounded-full bg-brand transition-[width] duration-200 ease-linear" style={{ width: `${(secs / scenario.durationSec) * 100}%` }} />
        </div>
        <p className="tabular mt-1 text-[11px] text-muted-foreground">Simulated time {simClock(scenario.startHour, secs)}</p>
      </div>
    </div>
  );
}

function DrillWait({ p }: { p: DrillArrival }) {
  const mins = useDrill((s) => Math.max(0, Math.floor(s.elapsed - p.at)));
  const target = DRILL_TARGET[p.triage];
  return (
    <span className={cn("tabular text-xs font-semibold", mins > target ? "text-danger" : mins > target * 0.75 ? "text-warning" : "text-foreground")} title={`Target ${target} simulated minutes`}>
      {mins} min
      {mins > target && <span className="sr-only"> over target</span>}
    </span>
  );
}

function DrillTally() {
  const placements = useDrill((s) => s.placements);
  const queue = useDrill((s) => s.queue);
  const upcoming = useDrill((s) => s.upcoming.length);
  const beds = useDrill((s) => s.beds);
  const heldAtStart = useDrill((s) => s.heldAtStart);
  const sc = useMemo(() => scoreDrill({ placements, queue, beds, heldAtStart }), [placements, queue, beds, heldAtStart]);
  const rows = [
    { label: "Placed", value: `${sc.placed} of ${sc.arrived}`, sub: upcoming ? `${upcoming} still to arrive` : "all have arrived" },
    { label: "Right bed first time", value: sc.placed ? `${sc.rightPct}%` : "–", sub: `${sc.right} of ${sc.placed}` },
    { label: "Within wait target", value: sc.placed ? `${sc.withinTarget} of ${sc.placed}` : "–", sub: "by triage category" },
    { label: "Post-op beds protected", value: `${sc.heldProtected} of ${sc.heldAtStart}`, sub: "held for OT cases" },
  ];
  return (
    <div>
      <div className="flex items-center gap-3 border-b border-border/70 px-4 py-3">
        <span className="grid size-9 place-items-center rounded-lg bg-xp-soft text-xp">
          <Trophy aria-hidden className="size-[18px]" />
        </span>
        <div>
          <p className="text-[11px] font-medium text-muted-foreground">Drill score so far</p>
          <p className="tabular text-xl leading-tight font-semibold" data-testid="drill-score-live">
            {sc.score}
          </p>
        </div>
      </div>
      <dl className="divide-y divide-border/70">
        {rows.map((r) => (
          <div key={r.label} className="flex items-baseline gap-2 px-4 py-2">
            <dt className="min-w-0 flex-1 text-xs text-muted-foreground">{r.label}</dt>
            <dd className="text-right">
              <span className="tabular text-[13px] font-semibold">{r.value}</span>
              <span className="tabular block text-[10.5px] text-muted-foreground">{r.sub}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function DrillFeed() {
  const log = useDrill((s) => s.log);
  const startHour = useDrill((s) => s.scenario?.startHour ?? 18);
  return (
    <ul className="scrollbar-thin min-h-0 flex-1 space-y-1.5 overflow-y-auto px-4 py-2.5" aria-label="Drill events" aria-live="off">
      {log.length === 0 && <li className="text-xs text-muted-foreground">Waiting for the first arrival…</li>}
      {log.slice(0, 14).map((l, i) => (
        <li key={`${l.t}-${l.text}`} className={cn("flex gap-2 text-[11.5px] leading-snug", i > 5 && "opacity-60")}>
          <span className="tabular w-12 shrink-0 text-muted-foreground">{simClock(startHour, l.t).replace(" pm", "").replace(" am", "")}</span>
          <span className={cn("mt-1 size-1.5 shrink-0 rounded-full", l.kind === "arrival" ? "bg-warning" : l.kind === "placed" ? "bg-brand" : "bg-success")} aria-hidden />
          <span className="min-w-0 text-foreground/85">{l.text}</span>
        </li>
      ))}
    </ul>
  );
}

function DrillPlay() {
  const board = useQuery("ops:board", () => opsApi.board());
  const scenario = useDrill((s) => s.scenario)!;
  const status = useDrill((s) => s.status);
  const speed = useDrill((s) => s.speed);
  const beds = useDrill((s) => s.beds);
  const queue = useDrill((s) => s.queue);
  const [sel, setSel] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const units = useMemo(() => board?.units ?? [], [board]);
  const unitMap = useMemo(() => new Map(units.map((u) => [u.code, u])), [units]);
  const active = dragging ?? sel;
  const activePatient = queue.find((p) => p.id === active);
  const suggestions = useMemo(() => (activePatient ? suggestBeds(beds, unitMap, activePatient) : []), [activePatient, beds, unitMap]);
  const suggested = useMemo(() => Object.fromEntries(suggestions.map((s, i) => [s.bed.id, i + 1])), [suggestions]);
  const ahead = activePatient ? aheadInTriage(queue, activePatient) : undefined;

  const live = useRef({ sel, unitMap });
  live.current = { sel, unitMap };

  const tryPlace = useCallback((patientId: string, bedId: string) => {
    const st = useDrill.getState();
    const p = st.queue.find((q) => q.id === patientId);
    const bed = st.beds.find((b) => b.id === bedId);
    if (!p || !bed) return;
    if (bed.status === "held") {
      st.noteHoldAttempt();
      return toast({ kind: "info", title: `${bed.id} is held for a post-op patient`, body: "Held beds stay protected, even in a surge." });
    }
    if (bed.status !== "ready") return toast({ kind: "info", title: `${bed.id} cannot take a patient`, body: bed.status === "cleaning" ? "It is still being cleaned." : "It is occupied." });
    const first = aheadInTriage(st.queue, p);
    if (first) {
      setSel(first.id);
      return toast({ kind: "info", title: "Clinical priority comes first", body: `${first.name} (${TRIAGE[first.triage].label}) is waiting for the same type of bed. Place them before ${p.name}.` });
    }
    const issues = placementIssues(bed, live.current.unitMap.get(bed.unit)!, p);
    st.place(patientId, bedId, issues.length === 0);
    if (issues.length) toast({ kind: "info", title: "Not the right bed", body: `${issues[0]} Counted as a likely transfer.` });
    setSel(null);
  }, []);

  const onBedPick = useCallback(
    (bedId: string) => {
      if (live.current.sel) tryPlace(live.current.sel, bedId);
      else toast({ kind: "hint", title: "Select a patient first", body: "Click a patient in the queue, then a bed. Or drag the patient onto a bed." });
    },
    [tryPlace],
  );
  const onSelect = useCallback((id: string) => setSel((cur) => (cur === id ? null : id)), []);
  const onDragEnd = (e: DragEndEvent) => {
    setDragging(null);
    if (e.over) tryPlace(String(e.active.id), String(e.over.id));
  };

  return (
    <div className="space-y-3" data-testid="drill-play">
      <section className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-info/35 bg-info-soft/50 px-4 py-2.5">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-wide text-info uppercase">
            <GraduationCap aria-hidden className="size-3.5" /> Drill · training copy · live beds are not touched
          </p>
          <p className="text-base leading-tight font-semibold">{scenario.name}</p>
        </div>
        <DrillClock />
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border border-border bg-card p-0.5" role="group" aria-label="Drill speed">
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                data-testid={`speed-${s}`}
                aria-pressed={speed === s}
                onClick={() => useDrill.getState().setSpeed(s)}
                className={cn("tabular rounded-md px-2.5 py-1 text-xs font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring", speed === s ? "bg-brand text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
              >
                {s}×
              </button>
            ))}
          </div>
          <Button variant="outline" size="lg" onClick={() => useDrill.getState().togglePause()} data-testid="drill-pause">
            {status === "paused" ? <Play /> : <Pause />}
            {status === "paused" ? "Resume" : "Pause"}
          </Button>
          <Button variant="outline" size="lg" onClick={() => useDrill.getState().end()} data-testid="end-drill">
            <CircleStop /> End drill
          </Button>
        </div>
      </section>

      <DndContext
        sensors={sensors}
        onDragStart={(e) => {
          setDragging(String(e.active.id));
          setSel(String(e.active.id));
        }}
        onDragEnd={onDragEnd}
        onDragCancel={() => setDragging(null)}
      >
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[268px_minmax(0,1fr)_268px]">
          <div className="relative min-h-0 xl:order-1">
            <Panel
              flush
              className="flex max-h-[23rem] flex-col xl:absolute xl:inset-0 xl:max-h-none"
              data-testid="drill-queue"
              title={
                <span className="flex items-center gap-2">
                  <Siren aria-hidden className="size-4 text-danger" />
                  Drill ER queue
                  <span className="tabular rounded-full bg-muted px-1.5 text-[11px] font-semibold text-muted-foreground">{queue.length}</span>
                </span>
              }
            >
              <p className="flex items-start gap-1.5 border-b border-border/70 bg-muted/50 px-3 py-1.5 text-[11px] leading-snug text-muted-foreground">
                <Lock aria-hidden className="mt-px size-3 shrink-0" />
                Triage order. Clinical priority always comes first.
              </p>
              <ul className="scrollbar-thin min-h-0 flex-1 space-y-2 overflow-y-auto p-2.5">
                <AnimatePresence initial={false}>
                  {queue.map((p, i) => (
                    <motion.li key={p.id} layout="position" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.2 }}>
                      <ErCard p={p} position={i + 1} selected={sel === p.id} onSelect={onSelect} wait={<DrillWait p={p} />}>
                        {sel === p.id && !dragging && <SuggestionList suggestions={suggestions} onChoose={(bedId) => tryPlace(p.id, bedId)} needs={bedTypeLabel(p.needs)} blockedBy={ahead ? `${ahead.name} (${TRIAGE[ahead.triage].label}) must be placed first.` : undefined} />}
                      </ErCard>
                    </motion.li>
                  ))}
                </AnimatePresence>
                {queue.length === 0 && <li className="px-4 py-10 text-center text-xs text-muted-foreground">No one is waiting. The next ambulance is on its way.</li>}
              </ul>
            </Panel>
          </div>

          <Panel flush className="md:col-span-2 xl:order-2 xl:col-span-1">
            <header className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-border/70 px-3 py-2">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <BedDouble aria-hidden className="size-4 text-info" />
                Drill board
                <span className="font-normal text-muted-foreground">· copy</span>
              </h2>
              <BedLegend className="ml-auto" />
            </header>
            <TypeCounts beds={beds} highlight={activePatient?.needs} />
            <div className="p-2.5" data-testid="drill-board">
              <BedBoard beds={beds} units={units} suggested={suggested} choosing={!!activePatient} onBedPick={onBedPick} roomNotes={{ er: `${queue.length} waiting`, ot: "Post-op beds held" }} />
            </div>
          </Panel>

          <div className="relative min-h-0 xl:order-3">
            <Panel flush className="flex max-h-[23rem] flex-col xl:absolute xl:inset-0 xl:max-h-none" data-testid="drill-side">
              <DrillTally />
              <p className="border-y border-border/70 bg-muted/50 px-4 py-1.5 text-[11px] font-medium text-muted-foreground">What is happening</p>
              <DrillFeed />
            </Panel>
          </div>
        </div>
        <DragOverlay dropAnimation={null}>{dragging && activePatient ? <DragChip p={activePatient} /> : null}</DragOverlay>
      </DndContext>
    </div>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* Score card                                                                                 */
/* ----------------------------------------------------------------------------------------- */

function ScoreCard({ onAgain }: { onAgain: (s: DrillScenario) => void }) {
  const scenario = useDrill((s) => s.scenario)!;
  const placements = useDrill((s) => s.placements);
  const queue = useDrill((s) => s.queue);
  const beds = useDrill((s) => s.beds);
  const heldAtStart = useDrill((s) => s.heldAtStart);
  const holdAttempts = useDrill((s) => s.holdAttempts);
  const elapsed = useDrill((s) => s.elapsed);
  const sc = useMemo(() => scoreDrill({ placements, queue, beds, heldAtStart }), [placements, queue, beds, heldAtStart]);
  const waiting = sc.stillWaiting.red + sc.stillWaiting.yellow + sc.stillWaiting.green;
  const tone = sc.pct >= 85 ? "success" : sc.pct >= 65 ? "brand" : sc.pct >= 40 ? "warning" : "danger";

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="mx-auto max-w-4xl" data-testid="drill-scorecard">
      <Panel flush>
        <div className="flex flex-wrap items-center gap-5 border-b border-border/70 px-6 py-5">
          <Ring value={sc.pct} size={84} stroke={7} tone={tone} label={`${sc.pct}% of the best possible score`}>
            <span className="text-lg">{sc.pct}%</span>
          </Ring>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <GraduationCap aria-hidden className="size-3.5" />
              Drill complete · {scenario.name} · {clock(elapsed)} played
            </p>
            <h2 className="mt-1 text-2xl leading-tight font-semibold tracking-tight" data-testid="drill-grade">
              {sc.grade}
            </h2>
            <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-muted-foreground">{sc.line}</p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-medium text-muted-foreground">Score</p>
            <p className="tabular text-4xl leading-none font-semibold tracking-tight" data-testid="drill-score">
              {sc.score}
            </p>
            <p className="tabular mt-1 text-[11px] text-muted-foreground">of {sc.max} possible</p>
          </div>
        </div>

        <dl className="grid grid-cols-2 divide-border/70 md:grid-cols-4 md:divide-x">
          {[
            { label: "Patients placed", value: `${sc.placed} of ${sc.arrived}`, sub: waiting ? `${waiting} still waiting at the end` : "no one left waiting" },
            { label: "Right bed first time", value: sc.placed ? `${sc.rightPct}%` : "–", sub: `${sc.right} of ${sc.placed} placements` },
            { label: "Within wait target", value: sc.placed ? `${sc.withinTarget} of ${sc.placed}` : "–", sub: "target depends on triage" },
            { label: "Post-op beds protected", value: `${sc.heldProtected} of ${sc.heldAtStart}`, sub: holdAttempts ? `${holdAttempts} attempt${holdAttempts === 1 ? "" : "s"} to use a held bed blocked` : "held for OT cases throughout" },
          ].map((m) => (
            <div key={m.label} className="px-6 py-4">
              <dt className="text-[11px] font-medium text-muted-foreground">{m.label}</dt>
              <dd className="tabular mt-1 text-xl leading-tight font-semibold">{m.value}</dd>
              <dd className="mt-0.5 text-[11px] text-muted-foreground">{m.sub}</dd>
            </div>
          ))}
        </dl>

        <div className="border-t border-border/70 px-6 py-4">
          <h3 className="text-xs font-semibold text-muted-foreground">Average bed wait by triage category (simulated minutes)</h3>
          <ul className="mt-2.5 grid gap-2.5 md:grid-cols-3">
            {(["red", "yellow", "green"] as Triage[]).map((t) => {
              const avg = sc.avgWait[t];
              const target = DRILL_TARGET[t];
              const ok = avg !== null && avg <= target;
              return (
                <li key={t} className="rounded-lg border border-border bg-surface/60 px-3 py-2.5" data-testid={`wait-${t}`}>
                  <div className="flex items-center justify-between gap-2">
                    <TriagePill triage={t} />
                    {avg === null ? <span className="text-[11px] text-muted-foreground">none placed</span> : <StatusPill tone={ok ? "success" : "warning"}>{ok ? "Within target" : "Over target"}</StatusPill>}
                  </div>
                  <p className="mt-2 flex items-baseline gap-1.5">
                    <span className="tabular text-xl leading-none font-semibold">{avg === null ? "–" : avg}</span>
                    <span className="text-[11px] text-muted-foreground">min average · target {target}</span>
                  </p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className={cn("h-full rounded-full", { danger: "bg-danger", warning: "bg-warning", success: "bg-success" }[triageTone[t] as "danger" | "warning" | "success"])} style={{ width: `${avg === null ? 0 : Math.min(100, (avg / (target * 1.6)) * 100)}%` }} />
                  </div>
                  {sc.stillWaiting[t] > 0 && <p className="mt-1.5 text-[11px] text-danger">{sc.stillWaiting[t]} still waiting at the end</p>}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-border/70 bg-muted/40 px-6 py-3.5">
          <Button size="lg" onClick={() => onAgain(scenario)} data-testid="drill-again">
            <RotateCcw /> Run again
          </Button>
          <Button size="lg" variant="outline" onClick={() => useDrill.getState().reset()} data-testid="drill-back">
            Choose another drill <ArrowRight />
          </Button>
          <p className="ml-auto flex items-center gap-2 text-[11px] text-muted-foreground">
            <Illustrative>Training</Illustrative>
            Drill results are for practice and never count towards the live flow score.
          </p>
        </div>
      </Panel>
    </motion.div>
  );
}
