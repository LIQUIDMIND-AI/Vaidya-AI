"use client";

// FLOW-01: Bed board. A floor plan of all 200 beds, grouped by ward and unit. Each bed is a
// small tile whose status is shown by colour AND a mark (never colour alone); the legend is
// always visible. The same board is used live and, on a separate copy, in drill mode.

import { memo, useMemo } from "react";
import { useDroppable } from "@dnd-kit/core";
import { Check, Lock, Siren, Scissors, ArrowUpDown, type LucideIcon } from "lucide-react";
import { BED_TYPES, type Bed, type BedStatus, type BedType, type Unit } from "@/data/operations";
import { cn } from "@/lib/utils";
import { countByType, genderLabel, statusLabel } from "./logic";

/* ----------------------------------------------------------------------------------------- */
/* Status look: colour + mark                                                                 */
/* ----------------------------------------------------------------------------------------- */

const tileLook: Record<BedStatus, string> = {
  occupied: "bg-foreground/[0.09] text-foreground/60 dark:bg-foreground/[0.14]",
  discharge: "bg-warning-soft text-warning ring-1 ring-inset ring-warning/45",
  cleaning: "bg-info-soft text-info ring-1 ring-inset ring-info/35 bg-[repeating-linear-gradient(135deg,transparent_0_3px,color-mix(in_oklch,var(--info)_16%,transparent)_3px_5px)]",
  ready: "bg-success-soft text-success ring-1 ring-inset ring-success/50",
  held: "bg-brand-soft text-brand-strong outline-1 outline-dashed -outline-offset-1 outline-brand",
};

export function StatusMark({ status, className }: { status: BedStatus; className?: string }) {
  if (status === "ready") return <Check aria-hidden strokeWidth={3.5} className={cn("size-2.5", className)} />;
  if (status === "held") return <Lock aria-hidden strokeWidth={3} className={cn("size-2.5", className)} />;
  if (status === "occupied") return <span aria-hidden className={cn("block size-[5px] rounded-full bg-current", className)} />;
  return (
    <span aria-hidden className={cn("text-[9px] leading-none font-bold", className)}>
      {status === "discharge" ? "D" : "C"}
    </span>
  );
}

const LEGEND: BedStatus[] = ["occupied", "discharge", "cleaning", "ready", "held"];

export function BedLegend({ className }: { className?: string }) {
  return (
    <ul className={cn("flex flex-wrap items-center gap-x-3 gap-y-1", className)} aria-label="Bed status legend">
      {LEGEND.map((s) => (
        <li key={s} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <span className={cn("grid size-4 place-items-center rounded-[4px]", tileLook[s])}>
            <StatusMark status={s} />
          </span>
          {s === "discharge" ? "Discharge today" : s === "held" ? "Held for post-op" : statusLabel(s)}
        </li>
      ))}
    </ul>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* Counts per bed type                                                                        */
/* ----------------------------------------------------------------------------------------- */

export function TypeCounts({ beds, highlight, className }: { beds: Bed[]; highlight?: BedType | null; className?: string }) {
  const counts = useMemo(() => countByType(beds), [beds]);
  return (
    <dl className={cn("grid grid-cols-4 divide-x divide-border/70 border-b border-border/70 lg:grid-cols-8", className)} aria-label="Beds by type" data-testid="type-counts">
      {BED_TYPES.map((t, i) => {
        const c = counts[t.id];
        if (!c) return null;
        const pct = Math.round((c.occupied / c.total) * 100);
        return (
          <div key={t.id} data-type={t.id} className={cn("min-w-0 px-2 py-2 transition-colors", i >= 4 && "max-lg:border-t max-lg:border-border/70", i === 4 && "max-lg:border-l-0", highlight === t.id && "bg-brand-soft/60")}>
            <dt className="truncate text-[11px] font-medium text-muted-foreground">{t.label}</dt>
            <dd className="mt-0.5 flex items-baseline gap-0.5 whitespace-nowrap">
              <span className="tabular text-[15px] leading-none font-semibold text-foreground">{c.occupied}</span>
              <span className="tabular text-[10.5px] text-muted-foreground">/{c.total}</span>
              <span className={cn("tabular ml-auto inline-flex items-center gap-0.5 text-[11px] font-semibold", c.ready === 0 ? "text-danger" : "text-success")}>
                <Check aria-hidden strokeWidth={3} className="size-3" />
                {c.ready}
                <span className="sr-only"> ready</span>
              </span>
            </dd>
            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted" role="img" aria-label={`${pct}% occupied`}>
              <div className={cn("h-full rounded-full", pct >= 90 ? "bg-danger/70" : pct >= 80 ? "bg-warning/70" : "bg-brand/70")} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </dl>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* Tiles                                                                                      */
/* ----------------------------------------------------------------------------------------- */

interface TileProps {
  id: string;
  n: number;
  status: BedStatus;
  /** 1–3 when Vaidya suggests this bed for the selected patient. */
  rank: number;
  dim: boolean;
  pending: boolean;
  focus: boolean;
  label: string;
  onPick: (bedId: string, el: HTMLElement) => void;
}

const TileFace = memo(function TileFace({ id, n, status, rank, dim, pending, focus, label, onPick, over }: TileProps & { over: boolean }) {
  return (
    <button
      type="button"
      data-bed={id}
      data-status={status}
      data-rank={rank || undefined}
      aria-label={label}
      title={label}
      onClick={(e) => onPick(id, e.currentTarget)}
      className={cn(
        "relative flex h-7 w-full min-w-0 flex-col items-center justify-center gap-[3px] rounded-[5px] outline-offset-2 transition-[transform,opacity,box-shadow] duration-150 select-none hover:z-10 hover:scale-110 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-ring",
        rank ? "z-10 bg-brand text-primary-foreground shadow-[0_0_0_3px_color-mix(in_oklch,var(--brand)_28%,transparent)]" : tileLook[status],
        dim && !rank && !pending && "opacity-35",
        pending && "z-10 scale-110 shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--brand)]",
        focus && "z-10 scale-125 shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--brand),0_0_0_9px_color-mix(in_oklch,var(--brand)_22%,transparent)]",
        over && (status === "ready" ? "z-20 scale-125 shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--foreground)]" : "z-20 opacity-100 shadow-[0_0_0_2px_var(--danger)]"),
      )}
    >
      {rank > 0 && <span aria-hidden className="absolute inset-0 animate-ping rounded-[5px] bg-brand/30 [animation-duration:1.8s]" />}
      <span aria-hidden className="tabular relative text-[8.5px] leading-none font-medium opacity-80">
        {String(n).padStart(2, "0")}
      </span>
      {rank ? <span className="relative text-[10px] leading-none font-bold">{rank}</span> : <StatusMark status={status} className="relative" />}
    </button>
  );
});

function BedTile(props: TileProps) {
  const { setNodeRef, isOver } = useDroppable({ id: props.id });
  return (
    <div ref={setNodeRef} className="min-w-0">
      <TileFace {...props} over={isOver} />
    </div>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* Floor plan                                                                                 */
/* ----------------------------------------------------------------------------------------- */

type PlanItem = { unit: string } | { room: string; detail?: string; cols: number; icon: LucideIcon; key: "er" | "ot" | "core" };

const FLOORS: { floor: number; items: PlanItem[] }[] = [
  { floor: 5, items: [{ unit: "5P" }, { unit: "ISO" }, { room: "Lifts", detail: "Nurses' station", cols: 5, icon: ArrowUpDown, key: "core" }] },
  { floor: 4, items: [{ unit: "4A" }, { unit: "4B" }] },
  { floor: 3, items: [{ unit: "3A" }, { unit: "3B" }] },
  { floor: 2, items: [{ unit: "I" }, { unit: "C" }, { unit: "H" }, { room: "OT complex", detail: "OT 1 to OT 4", cols: 10, icon: Scissors, key: "ot" }] },
  { floor: 1, items: [{ unit: "P" }, { unit: "DC" }, { room: "Emergency", cols: 5, icon: Siren, key: "er" }] },
];

export interface BedBoardProps {
  beds: Bed[];
  units: Unit[];
  /** Bed id → rank (1–3) for the selected patient. */
  suggested?: Record<string, number>;
  /** A patient is selected or being dragged: beds that cannot take a patient are dimmed. */
  choosing?: boolean;
  pendingBedId?: string | null;
  focusBedId?: string | null;
  onBedPick: (bedId: string, el: HTMLElement) => void;
  /** Small live notes inside the non-bed rooms of the plan. */
  roomNotes?: Partial<Record<"er" | "ot" | "core", string>>;
  className?: string;
}

const NONE: Record<string, number> = {};

export function BedBoard({ beds, units, suggested = NONE, choosing = false, pendingBedId, focusBedId, onBedPick, roomNotes, className }: BedBoardProps) {
  const byUnit = useMemo(() => {
    const m = new Map<string, Bed[]>();
    for (const b of beds) (m.get(b.unit) ?? m.set(b.unit, []).get(b.unit)!).push(b);
    return m;
  }, [beds]);
  const unitByCode = useMemo(() => new Map(units.map((u) => [u.code, u])), [units]);

  return (
    <div className={cn("space-y-1.5", className)} data-testid="bed-board" role="group" aria-label="Floor plan of 200 beds">
      {FLOORS.map((f) => (
        <div key={f.floor} className="flex items-stretch gap-1.5">
          <div className="flex w-5 shrink-0 flex-col items-center justify-center rounded-md bg-muted/70 text-muted-foreground" aria-hidden>
            <span className="text-[8px] leading-none font-medium tracking-wide uppercase">Fl</span>
            <span className="tabular mt-0.5 text-[11px] leading-none font-semibold">{f.floor}</span>
          </div>
          <div className="flex min-w-0 flex-1 gap-1.5">
            {f.items.map((it) => {
              if ("room" in it) {
                const I = it.icon;
                return (
                  <div key={it.room} style={{ flex: `${it.cols} 1 0%` }} className="flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg border border-dashed border-border px-1 py-1.5 text-center text-muted-foreground">
                    <I aria-hidden className="size-3.5 opacity-70" />
                    <span className="max-w-full truncate text-[10.5px] leading-tight font-semibold">{it.room}</span>
                    <span className="tabular max-w-full truncate text-[10px] leading-tight">{roomNotes?.[it.key] ?? it.detail}</span>
                  </div>
                );
              }
              const u = unitByCode.get(it.unit);
              const list = byUnit.get(it.unit) ?? [];
              if (!u) return null;
              const ready = list.filter((b) => b.status === "ready").length;
              return (
                <section key={u.code} style={{ flex: `${u.cols} 1 0%` }} data-unit={u.code} className="min-w-0 rounded-lg border border-border/80 bg-surface/70 px-1.5 pt-1 pb-1.5" aria-label={`${u.name}: ${list.length} beds, ${ready} ready`}>
                  <header className="mb-1 flex items-baseline gap-1.5 px-0.5">
                    <h3 className="shrink-0 text-[11px] leading-4 font-semibold text-foreground">{u.cols <= 5 && u.name.length > 8 ? u.name.split(" ")[0] : u.name}</h3>
                    <span className="min-w-0 flex-1 truncate text-[10px] leading-4 text-muted-foreground">{u.cols >= 9 ? `${u.type === "general" ? "General · " : ""}${genderLabel(u)}` : ""}</span>
                    <span className={cn("tabular inline-flex shrink-0 items-center gap-0.5 text-[10px] leading-4 font-semibold", ready ? "text-success" : "text-muted-foreground")}>
                      <Check aria-hidden strokeWidth={3} className="size-2.5" />
                      {ready}
                    </span>
                  </header>
                  <div className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${u.cols}, minmax(0, 1fr))` }}>
                    {list.map((b) => (
                      <BedTile
                        key={b.id}
                        id={b.id}
                        n={b.n}
                        status={b.status}
                        rank={suggested[b.id] ?? 0}
                        dim={choosing && b.status !== "ready"}
                        pending={pendingBedId === b.id}
                        focus={focusBedId === b.id}
                        label={`Bed ${b.id} · ${statusLabel(b.status)}${b.occupant?.name ? ` · ${b.occupant.name}` : ""}${b.heldFor ? ` · ${b.heldFor}` : ""}`}
                        onPick={onBedPick}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
