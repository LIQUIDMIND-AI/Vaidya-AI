"use client";

// ICU-01: Bed grid · ICU-02: Round summary · ICU-03: Deterioration flags and acceptance rate.

import { useState } from "react";
import { Activity, Cable, FlaskConical, Wind } from "lucide-react";
import { SourceChips } from "@/components/ai/citations";
import { WorkspaceHeader } from "@/components/game/home";
import { BedCard, lineDue } from "@/components/icu/bed-grid";
import { BedSheet } from "@/components/icu/bed-sheet";
import { AcceptanceTile, FlagsPanel, useFlagStates } from "@/components/icu/flags";
import { Illustrative, StatTile } from "@/components/kit";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@/lib/adapters/hooks";
import { icuApi } from "@/lib/adapters/icu";
import { cite } from "@/lib/adapters/knowledge";

export default function IcuPage() {
  const beds = useQuery("icu:beds", () => icuApi.beds());
  const flags = useQuery("icu:flags", () => icuApi.flags());
  const seed = useQuery("icu:acceptance", () => icuApi.acceptance());
  const reasons = useQuery("icu:reasons", () => icuApi.dismissReasons());
  const [states] = useFlagStates();
  const [openBed, setOpenBed] = useState<string | null>(null);

  if (!beds || !flags || !seed || !reasons) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  const openFlags = flags.filter((f) => !states[f.id]);
  const flagByBed = (bed: string) => flags.find((f) => f.bed === bed);
  const isOpen = (bed: string) => openFlags.some((f) => f.bed === bed);
  const ventilated = beds.filter((b) => b.lines.some((l) => l.name === "Ventilator")).length;
  const central = beds.filter((b) => b.lines.some((l) => l.name === "Central line"));
  const due = beds.flatMap((b) => b.lines.filter(lineDue)).length;
  const pending = beds.reduce((n, b) => n + b.pending.length, 0);
  const current = beds.find((b) => b.bed === openBed) ?? null;

  return (
    <div>
      <WorkspaceHeader
        waiting={openFlags.length}
        waitingLabel="Flags to acknowledge or explain"
        waitingHint={openFlags.length ? openFlags.map((f) => f.bed).join(" · ") : "all handled"}
        subtitle="18 beds on one screen: trends from the monitors, lines and tubes days, and flags you can challenge."
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <FlagsPanel flags={flags} beds={beds} states={states} reasons={reasons} />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1 xl:content-start">
          <AcceptanceTile seed={seed} states={states} />
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-2">
            <StatTile label="Beds occupied" value={`${beds.length}/18`} sub="12 ICU · 6 CCU" icon={Activity} tone="brand" />
            <StatTile label="On ventilator" value={ventilated} sub="ventilator days tracked" icon={Wind} tone="info" />
            <StatTile label="Central lines" value={central.length} sub={`${due} lines or tubes due a review`} icon={Cable} tone={due ? "warning" : "success"} hint="The central line care bundle asks for a daily check on whether each line is still needed." />
            <StatTile label="Pending tests" value={pending} sub="across both units" icon={FlaskConical} tone="neutral" />
          </div>
        </div>
      </div>

      {(["ICU", "CCU"] as const).map((unit) => {
        const list = beds.filter((b) => b.unit === unit);
        return (
          <section key={unit} className="mt-8" data-testid={`icu-grid-${unit}`}>
            <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold">{unit === "ICU" ? "Intensive care unit" : "Cardiac care unit"}</h2>
                <p className="text-xs text-muted-foreground">
                  {list.length} beds · vitals are the last 24 hours, charted from the monitors without typing
                </p>
              </div>
              <Illustrative />
            </div>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {list.map((b) => (
                <BedCard key={b.bed} bed={b} flagged={isOpen(b.bed)} onOpen={() => setOpenBed(b.bed)} />
              ))}
            </div>
          </section>
        );
      })}

      <div className="mt-6 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
        <SourceChips citations={[cite("nabh-hic", "HIC 5")]} label="Line day counts follow" />
        <span>Vaidya charts and summarises. It does not diagnose, and it does not change any monitor alarm.</span>
      </div>

      <BedSheet bed={current} flag={current ? flagByBed(current.bed) : undefined} flagOpen={current ? isOpen(current.bed) : false} onClose={() => setOpenBed(null)} />
    </div>
  );
}
