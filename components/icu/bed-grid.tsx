"use client";

// ICU-01: Bed grid. One card per bed with sparkline vitals, lines and tubes (with day counts)
// and pending tests. Clicking a bed opens the detail sheet.

import { Clock, TriangleAlert } from "lucide-react";
import { Sparkline, StatusPill } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import type { IcuBed } from "@/lib/adapters/icu";
import { cn } from "@/lib/utils";

const last = (a: number[]) => a[a.length - 1];

function Vital({ label, value, unit, data }: { label: string; value: string; unit: string; data: number[] }) {
  return (
    <div className="min-w-0">
      <p className="text-[10.5px] font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className="tabular mt-0.5 text-[15px] leading-tight font-semibold whitespace-nowrap">
        {value}
        <span className="ml-0.5 text-[10.5px] font-normal text-muted-foreground">{unit}</span>
      </p>
      <Sparkline data={data} height={22} className="mt-1" />
    </div>
  );
}

export function lineDue(l: { day: number; reviewAfter?: number }) {
  return !!l.reviewAfter && l.day >= l.reviewAfter;
}

export function BedCard({ bed, flagged, onOpen }: { bed: IcuBed; flagged: boolean; onOpen: () => void }) {
  return (
    <div
      role="button"
      tabIndex={0}
      data-testid="icu-bed"
      data-bed={bed.bed}
      onClick={onOpen}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen())}
      className={cn(
        "group flex cursor-pointer flex-col rounded-xl border bg-card p-3.5 text-left shadow-[0_1px_2px_rgb(15_60_60/0.04)] transition-[box-shadow,border-color] duration-150 outline-none hover:border-brand/50 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring",
        flagged ? "border-warning/50" : "border-border",
      )}
    >
      <div className="flex items-center gap-2">
        <span className={cn("tabular rounded-md px-1.5 py-0.5 text-[11px] font-semibold", flagged ? "bg-warning-soft text-warning" : "bg-brand-soft text-brand-strong")}>{bed.bed}</span>
        <span className="text-[11px] text-muted-foreground">
          {bed.unit} day {bed.icuDay}
        </span>
        {flagged && (
          <StatusPill tone="warning" icon={TriangleAlert} className="ml-auto">
            Review suggested
          </StatusPill>
        )}
      </div>
      <div className="mt-2 flex items-baseline gap-1.5">
        {bed.patientId ? <PatientLink id={bed.patientId} name={bed.name} className="truncate text-sm font-semibold" /> : <span className="truncate text-sm font-semibold">{bed.name}</span>}
        <span className="shrink-0 text-xs text-muted-foreground">
          {bed.age} {bed.sex}
        </span>
      </div>
      <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground" title={bed.diagnosis}>
        {bed.diagnosis}
      </p>
      <p className="mt-0.5 truncate text-[11px] text-foreground/75">{bed.support}</p>

      <div className="mt-3 grid grid-cols-3 gap-3 border-t border-border/70 pt-3">
        <Vital label="Heart rate" value={String(last(bed.hr))} unit="/min" data={bed.hr} />
        <Vital label="BP" value={`${last(bed.sbp)}/${last(bed.dbp)}`} unit="" data={bed.sbp} />
        <Vital label="SpO2" value={String(last(bed.spo2))} unit="%" data={bed.spo2} />
      </div>

      <ul className="mt-3 flex flex-wrap gap-1" aria-label="Lines and tubes">
        {bed.lines.map((l) => (
          <li key={l.name} className={cn("tabular inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px]", lineDue(l) ? "border-warning/40 bg-warning-soft text-warning" : "border-border bg-surface text-foreground/80")}>
            {l.name}
            <span className="font-semibold">day {l.day}</span>
          </li>
        ))}
      </ul>

      <p className="mt-auto flex items-center gap-1.5 pt-3 text-[11px] text-muted-foreground">
        <Clock aria-hidden className="size-3 shrink-0" />
        <span className="truncate">
          <span className="font-medium text-foreground/80">{bed.pending.length} pending:</span> {bed.pending.join(" · ")}
        </span>
      </p>
    </div>
  );
}
