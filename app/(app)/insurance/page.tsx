"use client";

// INS-01: Claims board. Kanban: Pre-auth draft, Sent, Insurer query, Approved, Final bill,
// Settled, Deducted. Each card shows patient, payer (fictional), amount in ₹ and days waiting.

import { useMemo, useState } from "react";
import Link from "next/link";
import { DndContext, DragOverlay, PointerSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { ArrowUpRight, FileCheck, GripVertical, Stamp } from "lucide-react";
import { STAGES, claimHref, setClaimStage, stageLabel } from "@/components/insurance/shared";
import { TaskInbox, WorkspaceHeader } from "@/components/game/home";
import { EngineLabel, Ring, StatTile, StatusPill, WaitChip, scoreTone } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { Button } from "@/components/ui/button";
import { patientById } from "@/data/patients";
import { data } from "@/lib/adapters/data";
import { useQuery } from "@/lib/adapters/hooks";
import { inr } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { K } from "@/lib/store/keys";
import type { Claim, ClaimStage } from "@/lib/types";
import { cn } from "@/lib/utils";

function CardBody({ c, dragging }: { c: Claim; dragging?: boolean }) {
  const p = patientById(c.patientId);
  const [signed] = useShared(K.summarySigned(c.patientId), false);
  const [finalOk, setFinalOk] = useShared(K.finalApproval(c.patientId), c.patientId === "P002");
  const canFinal = (c.stage === "approved" || c.stage === "finalBill") && c.patientId !== "P002" ? !finalOk : false;
  return (
    <div className={cn("rounded-xl border border-border bg-card p-3 shadow-[0_1px_2px_rgb(15_60_60/0.05)]", dragging && "rotate-1 shadow-xl")} data-testid="claim-card" data-claim={c.id} data-stage={c.stage}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          {p ? <PatientLink id={p.id} name={p.name} className="block truncate text-[13px]" /> : <span className="text-[13px] font-medium">{c.patientId}</span>}
          <p className="truncate text-[11px] text-muted-foreground">{c.payer}</p>
        </div>
        {c.stage === "draft" ? (
          <Ring value={c.readiness} size={34} stroke={3.5} tone={scoreTone(c.readiness)} label={`Readiness ${c.readiness}`}>
            {c.readiness}
          </Ring>
        ) : (
          <span className="shrink-0 font-mono text-[10px] whitespace-nowrap text-muted-foreground">{c.id}</span>
        )}
      </div>
      <p className="mt-2 line-clamp-2 text-xs leading-snug text-foreground/80">{c.procedure}</p>
      <div className="mt-2.5 flex items-center justify-between">
        <span className="tabular text-sm font-semibold">{inr(c.amount)}</span>
        <WaitChip tone={c.daysWaiting >= 2 && (c.stage === "query" || c.stage === "sent") ? "warning" : "neutral"}>{c.daysWaiting === 0 ? "today" : `${c.daysWaiting} d`}</WaitChip>
      </div>
      {c.deductedAmount && (
        <p className="mt-2 rounded-md bg-danger-soft px-2 py-1 text-[11px] leading-snug text-danger">
          −{inr(c.deductedAmount)} · {c.deductionReason}
        </p>
      )}
      {signed && (c.stage === "approved" || c.stage === "finalBill") && (
        <StatusPill tone="success" icon={FileCheck} className="mt-2" >
          Discharge summary signed
        </StatusPill>
      )}
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {c.stage !== "settled" && c.stage !== "sent" && (
          <Button asChild size="xs" variant="outline">
            <Link href={claimHref(c)} onPointerDown={(e) => e.stopPropagation()}>
              {c.stage === "draft" ? "Open builder" : c.stage === "query" ? "Draft reply" : c.stage === "deducted" ? "Draft appeal" : "Review codes"} <ArrowUpRight />
            </Link>
          </Button>
        )}
        {canFinal && c.stage === "finalBill" && (
          <Button
            size="xs"
            variant="outline"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => {
              setFinalOk(true);
              useDemo.getState().addTimeline(c.patientId, `Final discharge approval received from ${c.payer}`, { refId: c.id });
            }}
          >
            <Stamp /> Final approval received
          </Button>
        )}
        {finalOk && c.stage === "finalBill" && <StatusPill tone="success">Final approval in</StatusPill>}
      </div>
    </div>
  );
}

function DraggableCard({ c }: { c: Claim }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: c.id });
  return (
    <div ref={setNodeRef} className={cn("group relative touch-none", isDragging && "opacity-30")}>
      <button type="button" {...listeners} {...attributes} aria-label={`Move claim ${c.id}`} className="absolute top-1/2 -left-1 z-10 hidden -translate-y-1/2 cursor-grab rounded p-0.5 text-muted-foreground/60 group-hover:block hover:text-foreground">
        <GripVertical className="size-3.5" />
      </button>
      <CardBody c={c} />
    </div>
  );
}

function Column({ stage, claims }: { stage: (typeof STAGES)[number]; claims: Claim[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.id });
  const total = claims.reduce((n, c) => n + c.amount, 0);
  return (
    <section ref={setNodeRef} aria-label={stage.label} data-testid={`col-${stage.id}`} className={cn("flex w-[15.5rem] shrink-0 flex-col rounded-xl border bg-surface/70 transition-colors", isOver ? "border-brand/50 bg-brand-soft/40" : "border-border/70")}>
      <header className="px-3 pt-3 pb-2">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-semibold">{stage.label}</h2>
          <span className="tabular rounded-full bg-card px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground ring-1 ring-border">{claims.length}</span>
        </div>
        <p className="tabular mt-0.5 text-[11px] text-muted-foreground">
          {inr(total)} · {stage.hint}
        </p>
      </header>
      <div className="flex min-h-24 flex-1 flex-col gap-2 px-2 pb-2">
        {claims.map((c) => (
          <DraggableCard key={c.id} c={c} />
        ))}
      </div>
    </section>
  );
}

export default function ClaimsBoardPage() {
  const claims = useQuery("claims", () => data.claims());
  const [active, setActive] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const byStage = useMemo(() => {
    const m = new Map<ClaimStage, Claim[]>();
    for (const s of STAGES) m.set(s.id, []);
    for (const c of claims ?? []) m.get(c.stage)!.push(c);
    return m;
  }, [claims]);

  const onDragEnd = (e: DragEndEvent) => {
    setActive(null);
    const c = claims?.find((x) => x.id === e.active.id);
    const to = e.over?.id as ClaimStage | undefined;
    if (!c || !to || to === c.stage) return;
    setClaimStage(c, to, `Claim ${c.id} moved to “${stageLabel(to)}”`);
  };

  const list = claims ?? [];
  const drafts = list.filter((c) => c.stage === "draft");
  const queries = list.filter((c) => c.stage === "query");
  const open = list.filter((c) => !["settled", "deducted"].includes(c.stage));
  const deducted = list.reduce((n, c) => n + (c.deductedAmount ?? 0), 0);
  const dragged = list.find((c) => c.id === active);

  return (
    <>
      <WorkspaceHeader waiting={drafts.length + queries.length} waitingHint={`${drafts.length} pre-auths · ${queries.length} insurer queries`} subtitle="Every pre-auth is checked against that insurer's own rules before it is sent." />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Open claims" value={open.length} sub={`${inr(open.reduce((n, c) => n + c.amount, 0), { compact: true })} in progress`} />
        <StatTile label="Waiting on us" value={queries.length} sub="insurer queries to answer" tone={queries.length ? "warning" : "success"} />
        <StatTile label="Average readiness of drafts" value={drafts.length ? Math.round(drafts.reduce((n, c) => n + c.readiness, 0) / drafts.length) : "–"} sub="out of 100, before sending" />
        <StatTile label="Deducted this month" value={inr(deducted)} sub="2 claims · appeal drafts ready" tone="danger" />
      </div>

      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Claims board</h2>
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          <EngineLabel engine="TradeGuard" /> checks every file before it leaves the desk · drag a card to move it
        </span>
      </div>
      <DndContext sensors={sensors} onDragStart={(e) => setActive(String(e.active.id))} onDragEnd={onDragEnd} onDragCancel={() => setActive(null)}>
        <div className="scrollbar-thin -mx-1 flex gap-3 overflow-x-auto px-1 pb-3" data-testid="claims-board">
          {STAGES.map((s) => (
            <Column key={s.id} stage={s} claims={byStage.get(s.id) ?? []} />
          ))}
        </div>
        <DragOverlay>{dragged && <div className="w-[14.5rem]"><CardBody c={dragged} dragging /></div>}</DragOverlay>
      </DndContext>

      <TaskInbox className="mt-6" />
    </>
  );
}
