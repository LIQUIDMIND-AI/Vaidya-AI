"use client";

// FLOW-02, FLOW-03: the two queues beside the board. ER waiting queue in triage order (the
// game cannot reorder it) and today's OT list with the post-op bed of each case.

import { memo, useEffect, useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import { BedDouble, Check, GripVertical, HeartPulse, Lock, MapPin, ShieldAlert, Sparkles, TriangleAlert, Users, VenusAndMars } from "lucide-react";
import { StatusPill, type Tone } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { Button } from "@/components/ui/button";
import { TRIAGE, bedTypeLabel, type FlowOtCase, type Triage } from "@/data/operations";
import { fmtTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Candidate, Reason, Suggestion } from "./logic";

export const triageTone: Record<Triage, Tone> = { red: "danger", yellow: "warning", green: "success" };
const triageBar: Record<Triage, string> = { red: "bg-danger", yellow: "bg-warning", green: "bg-success" };

export function TriagePill({ triage, short }: { triage: Triage; short?: boolean }) {
  return (
    <StatusPill tone={triageTone[triage]} className="font-semibold">
      {TRIAGE[triage].label}
      {!short && <span className="font-normal opacity-80">· {TRIAGE[triage].meaning}</span>}
    </StatusPill>
  );
}

const two = (n: number) => String(n).padStart(2, "0");

/** Waiting clock. Ticks by itself so the board never re-renders for it. */
export function WaitClock({ since, targetMins }: { since: string; targetMins: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const secs = Math.max(0, Math.floor((now - new Date(since).getTime()) / 1000));
  return <WaitValue secs={secs} targetSecs={targetMins * 60} suffix={`Bed wait target ${targetMins} min`} />;
}

export function WaitValue({ secs, targetSecs, suffix }: { secs: number; targetSecs: number; suffix: string }) {
  const over = secs > targetSecs;
  const near = !over && secs > targetSecs * 0.75;
  return (
    <span className={cn("tabular inline-flex items-center gap-1 text-xs font-semibold", over ? "text-danger" : near ? "text-warning" : "text-foreground")} title={suffix} suppressHydrationWarning>
      {over && <TriangleAlert aria-hidden className="size-3" />}
      {Math.floor(secs / 60)}:{two(secs % 60)}
      <span className="sr-only">
        {" "}
        waiting. {suffix}. {over ? "Over target." : ""}
      </span>
    </span>
  );
}

const reasonIcon = { type: BedDouble, gender: VenusAndMars, isolation: ShieldAlert, team: Users } as const;

export function ReasonChips({ reasons, className }: { reasons: Reason[]; className?: string }) {
  return (
    <span className={cn("flex flex-wrap gap-1", className)}>
      {reasons.map((r) => {
        const I = reasonIcon[r.kind];
        return (
          <span key={r.kind} className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-1.5 py-px text-[10.5px] font-medium text-foreground/80">
            <I aria-hidden className="size-3 text-brand" />
            {r.label}
          </span>
        );
      })}
    </span>
  );
}

export function NeedChips({ c }: { c: Candidate }) {
  return (
    <span className="flex flex-wrap items-center gap-1">
      <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-px text-[10.5px] font-semibold text-foreground/80">
        <BedDouble aria-hidden className="size-3" />
        {bedTypeLabel(c.needs)}
      </span>
      {c.isolation && (
        <span className="inline-flex items-center gap-1 rounded-md bg-warning-soft px-1.5 py-px text-[10.5px] font-semibold text-warning">
          <ShieldAlert aria-hidden className="size-3" />
          {c.isolation}
        </span>
      )}
      <span className="truncate text-[10.5px] text-muted-foreground">{c.team}</span>
    </span>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* ER card                                                                                    */
/* ----------------------------------------------------------------------------------------- */

export interface QueuePatient extends Candidate {
  triage: Triage;
  complaint: string;
}

export const ErCard = memo(function ErCard({
  p,
  position,
  selected,
  onSelect,
  wait,
  children,
}: {
  p: QueuePatient;
  position: number;
  selected: boolean;
  onSelect: (id: string) => void;
  wait: React.ReactNode;
  children?: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: p.id });
  return (
    <div data-testid="er-card" data-er={p.id} data-triage={p.triage} data-selected={selected} className={cn("relative overflow-hidden rounded-lg border bg-card transition-[border-color,box-shadow,opacity] duration-150", selected ? "border-brand shadow-[0_0_0_3px_color-mix(in_oklch,var(--brand)_16%,transparent)]" : "border-border hover:border-foreground/25", isDragging && "opacity-40")}>
      <span aria-hidden className={cn("absolute inset-y-0 left-0 w-[3px]", triageBar[p.triage])} />
      <div
        ref={setNodeRef}
        {...listeners}
        {...attributes}
        role="button"
        tabIndex={0}
        aria-pressed={selected}
        aria-label={`${p.name}, ${TRIAGE[p.triage].label} triage, needs ${bedTypeLabel(p.needs)} bed. Select to see suggested beds, or drag onto a bed.`}
        onClick={() => onSelect(p.id)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(p.id);
          }
        }}
        className="cursor-grab touch-none py-2 pr-2.5 pl-3.5 outline-none focus-visible:bg-muted/60 active:cursor-grabbing"
      >
        <div className="flex items-center gap-2">
          <span className="tabular text-[10.5px] font-semibold text-muted-foreground">{position}</span>
          <TriagePill triage={p.triage} />
          <span className="ml-auto">{wait}</span>
          <GripVertical aria-hidden className="-mr-1 size-3.5 text-muted-foreground/50" />
        </div>
        <p className="mt-1.5 flex items-baseline gap-1.5">
          <span className="truncate text-[13px] font-semibold text-foreground">{p.name}</span>
          <span className="tabular shrink-0 text-[11px] text-muted-foreground">
            {p.age} {p.sex}
          </span>
        </p>
        <p className="truncate text-[11.5px] leading-snug text-muted-foreground" title={p.complaint}>
          {p.complaint}
        </p>
        <div className="mt-1.5">
          <NeedChips c={p} />
        </div>
      </div>
      {children}
    </div>
  );
});

/** Small card that follows the pointer while dragging. */
export function DragChip({ p }: { p: QueuePatient }) {
  return (
    <div className="flex w-56 cursor-grabbing items-center gap-2 rounded-lg border border-brand bg-card px-3 py-2 shadow-lg">
      <TriagePill triage={p.triage} short />
      <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">{p.name}</span>
      <span className="text-[11px] font-medium text-muted-foreground">{bedTypeLabel(p.needs)}</span>
    </div>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* Suggested beds                                                                             */
/* ----------------------------------------------------------------------------------------- */

export function SuggestionList({ suggestions, pendingBedId, onChoose, needs, blockedBy }: { suggestions: Suggestion[]; pendingBedId?: string | null; onChoose: (bedId: string) => void; needs: string; blockedBy?: string }) {
  return (
    <div className="border-t border-brand/25 bg-brand-soft/40 px-2.5 pt-2 pb-2.5" data-testid="suggestions">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-strong">
        <Sparkles aria-hidden className="size-3.5" />
        Suggested beds
        <span className="font-normal text-muted-foreground">· you confirm</span>
      </p>
      {blockedBy && (
        <p className="mt-1.5 flex items-start gap-1.5 rounded-md bg-warning-soft px-2 py-1.5 text-[11px] leading-snug text-warning">
          <Lock aria-hidden className="mt-px size-3 shrink-0" />
          {blockedBy}
        </p>
      )}
      {suggestions.length === 0 ? (
        <p className="mt-1.5 text-[11.5px] leading-snug text-muted-foreground">No {needs} bed is ready right now. Beds marked C are being cleaned; beds marked D are expected to free up today.</p>
      ) : (
        <ol className="mt-1.5 space-y-1.5">
          {suggestions.map((s, i) => (
            <li key={s.bed.id}>
              <button
                type="button"
                data-testid="suggestion"
                data-bed={s.bed.id}
                onClick={() => onChoose(s.bed.id)}
                className={cn("flex w-full items-start gap-2 rounded-lg border bg-card px-2 py-1.5 text-left transition-colors outline-none hover:border-brand focus-visible:ring-2 focus-visible:ring-ring", pendingBedId === s.bed.id ? "border-brand ring-1 ring-brand" : "border-border")}
              >
                <span className="tabular mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-[5px] bg-brand text-[10px] font-bold text-primary-foreground">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-1.5">
                    <span className="tabular text-[13px] font-semibold text-foreground">{s.bed.id}</span>
                    <span className="truncate text-[11px] text-muted-foreground">
                      {s.unit.name} · Floor {s.unit.floor}
                    </span>
                  </span>
                  <ReasonChips reasons={s.reasons} className="mt-1" />
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
      {suggestions.length > 0 && suggestions.length < 3 && <p className="mt-1.5 text-[10.5px] text-muted-foreground">Only {suggestions.length} matching {suggestions.length === 1 ? "bed is" : "beds are"} ready.</p>}
    </div>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* OT list                                                                                    */
/* ----------------------------------------------------------------------------------------- */

export const OtCard = memo(function OtCard({ c, heldBed, onShowBed, onHold }: { c: FlowOtCase; heldBed?: string; onShowBed: (bedId: string) => void; onHold: (c: FlowOtCase) => void }) {
  const own = c.postOp.ownBed;
  return (
    <li data-testid="ot-card" data-case={c.id} className={cn("rounded-lg border bg-card px-3 py-2", c.cardiac ? "border-brand/50" : "border-border")}>
      <div className="flex items-center gap-2">
        <span className="tabular text-[11px] font-semibold text-foreground">{fmtTime(c.time)}</span>
        <span className="text-[11px] text-muted-foreground">{c.theatre}</span>
        {c.cardiac && (
          <span className="ml-auto inline-flex items-center gap-1 rounded-md bg-brand-soft px-1.5 py-px text-[10.5px] font-semibold text-brand-strong">
            <HeartPulse aria-hidden className="size-3" />
            Cardiac
          </span>
        )}
      </div>
      <p className="mt-1 text-[13px] leading-snug font-semibold text-foreground">{c.procedure}</p>
      <p className="mt-0.5 truncate text-[11.5px] text-muted-foreground">
        {c.patientId ? <PatientLink id={c.patientId} name={c.patientName} className="text-[11.5px] font-medium text-foreground" /> : <span className="font-medium text-foreground">{c.patientName}</span>}
        <span className="tabular">
          {" "}
          · {c.age} {c.sex} · {c.surgeon}
        </span>
      </p>
      <div className="mt-2 flex items-center gap-2 border-t border-border/70 pt-2">
        <span className="min-w-0 flex-1 truncate text-[11px] text-muted-foreground" title={c.postOp.note}>
          Post-op: <span className="font-medium text-foreground/80">{bedTypeLabel(c.postOp.type)}</span>
        </span>
        {own ? (
          <button type="button" onClick={() => onShowBed(own)} className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring" title="Show on the board">
            <StatusPill tone="neutral" icon={MapPin}>
              Own bed {own}
            </StatusPill>
          </button>
        ) : heldBed ? (
          <button type="button" data-testid="held-pill" onClick={() => onShowBed(heldBed)} className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring" title="Show on the board">
            <StatusPill tone="brand" icon={Lock} className="font-semibold">
              {heldBed} held
            </StatusPill>
          </button>
        ) : (
          <>
            <StatusPill tone="warning">No bed held</StatusPill>
            <Button size="xs" data-testid="hold-bed" onClick={() => onHold(c)}>
              <Lock /> Hold a bed
            </Button>
          </>
        )}
      </div>
      {c.cardiac && heldBed && (
        <p className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-snug text-brand-strong">
          <Check aria-hidden className="mt-px size-3 shrink-0" />
          ICU bed held automatically from the OT list
        </p>
      )}
    </li>
  );
});
