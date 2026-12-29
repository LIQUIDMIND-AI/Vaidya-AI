"use client";

// NUR-01: Ward view. A tile per patient: bed, name, tasks due, medicines due in the next hour,
// and an early-warning flag from a standard rule-based score on mock vitals (a rule, not AI).
// Tablet-first: large touch targets, works at 820–1024 px.

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ClipboardList, ListChecks, Mic, Pill, TriangleAlert } from "lucide-react";
import { TaskInbox, WorkspaceHeader } from "@/components/game/home";
import { Panel, RuleTag } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { handoverPatients } from "@/data/nurse";
import { useQuery } from "@/lib/adapters/hooks";
import { nurseApi, type WardRow } from "@/lib/adapters/nurse";
import { fmtTime } from "@/lib/format";
import { useShared } from "@/lib/store/demo";
import { cn } from "@/lib/utils";
import { BedTile, EwsBadge, HANDOVER_ACK_KEY, MEDS_GIVEN_KEY, ewsMeta, isGiven, type MedsGiven } from "./shared";

export function Ward() {
  const rows = useQuery("nurse:ward", () => nurseApi.ward());
  const shift = useQuery("nurse:shift", () => nurseApi.shift());
  const [given] = useShared<MedsGiven>(MEDS_GIVEN_KEY, {});
  const [acks] = useShared<Record<string, string>>(HANDOVER_ACK_KEY, {});

  const medsDue = (rows ?? []).reduce((n, r) => n + r.meds.filter((m) => !isGiven(m, given)).length, 0);
  const handoversPending = handoverPatients.length - Object.keys(acks).length;
  const elevated = (rows ?? []).filter((r) => r.ews.band !== "low");
  const tasksDue = (rows ?? []).reduce((n, r) => n + r.tasks.length, 0);

  return (
    <div>
      <WorkspaceHeader
        waiting={medsDue}
        waitingLabel="Medicines due this hour"
        waitingHint={elevated.length ? `${elevated.length} patients on an early-warning flag` : undefined}
        waitingHref="/nurse/meds"
        subtitle="Ward 3B at a glance. Tap a bed to chart by voice."
      />

      {/* Shift summary strip */}
      <section aria-label="Shift summary" className="mb-5 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4" data-testid="shift-strip">
        <StripCell label={shift?.name ?? "Shift"} value={shift ? `${fmtTime(shift.from)} – ${fmtTime(shift.to)}` : "–"} sub={`${shift?.ward ?? "Ward 3B"} · ${rows?.length ?? 12} patients`} />
        <StripCell label="Medicines due this hour" value={rows ? medsDue : "–"} sub="Scan the wristband and the medicine" href="/nurse/meds" icon={Pill} tone={medsDue ? "warning" : "success"} />
        <StripCell label="Handovers pending" value={handoversPending} sub={shift ? `To ${shift.incomingNurse} at ${fmtTime(shift.to)}` : "At shift end"} href="/nurse/handover" icon={ClipboardList} tone={handoversPending ? "warning" : "success"} />
        <StripCell label="Tasks due" value={rows ? tasksDue : "–"} sub={elevated.length ? `${elevated.length} early-warning flags` : "No early-warning flags"} icon={ListChecks} tone={elevated.length ? "danger" : "success"} />
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Panel
          title="Ward 3B: 12 beds"
          description="Early-warning score (EWS) is worked out from the last set of vitals: respiratory rate, oxygen saturation, oxygen, BP, pulse and temperature."
          action={<RuleTag />}
          bodyClassName="p-3 md:p-4"
          data-testid="ward-view"
        >
          {!rows ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-40 animate-pulse rounded-xl bg-muted/60" />
              ))}
            </div>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {rows.map((r, i) => (
                <WardTile key={r.patient.id} r={r} index={i} given={given} />
              ))}
            </ul>
          )}
        </Panel>

        <div className="space-y-5">
          <TaskInbox />
          <Panel title="Quick actions">
            <div className="grid gap-2">
              <Button asChild size="lg" className="h-11 justify-start">
                <Link href="/nurse/chart/P001">
                  <Mic /> Voice charting: bed 12
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-11 justify-start">
                <Link href="/nurse/meds">
                  <Pill /> Start the medication round
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-11 justify-start">
                <Link href="/nurse/handover">
                  <ClipboardList /> Prepare SBAR handover
                </Link>
              </Button>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function StripCell({ label, value, sub, href, icon: I, tone = "neutral" }: { label: string; value: React.ReactNode; sub: string; href?: string; icon?: typeof Pill; tone?: "neutral" | "warning" | "success" | "danger" }) {
  const toneCls = { neutral: "bg-brand-soft text-brand", warning: "bg-warning-soft text-warning", success: "bg-success-soft text-success", danger: "bg-danger-soft text-danger" }[tone];
  const body = (
    <div className={cn("flex h-full min-h-[76px] items-center gap-3 bg-card px-4 py-3", href && "transition-colors hover:bg-surface")}>
      {I && (
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", toneCls)}>
          <I aria-hidden className="size-[18px]" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
        <p className="tabular text-lg leading-tight font-semibold">{value}</p>
        <p className="truncate text-[11px] text-muted-foreground">{sub}</p>
      </div>
      {href && <ArrowRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />}
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

function WardTile({ r, index, given }: { r: WardRow; index: number; given: MedsGiven }) {
  const p = r.patient;
  const meds = r.meds.filter((m) => !isGiven(m, given));
  const flagged = r.ews.band !== "low";
  const tone = ewsMeta[r.ews.band].tone;
  return (
    <motion.li initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, delay: index * 0.02 }}>
      <Link
        href={`/nurse/chart/${p.id}`}
        data-testid="ward-tile"
        data-patient={p.id}
        data-ews={r.ews.band}
        aria-label={`Bed ${p.bed}, ${p.name}. Early-warning score ${r.ews.score}, ${ewsMeta[r.ews.band].word}. ${r.tasks.length} tasks due, ${meds.length} medicines due.`}
        className={cn(
          "flex h-full flex-col rounded-xl border bg-card p-3.5 transition-shadow outline-none hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50",
          r.ews.band === "high" ? "border-danger/45" : r.ews.band === "medium" ? "border-warning/50" : "border-border",
        )}
      >
        <div className="flex items-start gap-3">
          <BedTile bed={p.bed} tone={flagged ? (tone as "danger" | "warning") : "neutral"} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] leading-tight font-semibold">{p.name}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {p.age} {p.sex}
              {p.allergies.length > 0 && <span className="font-medium text-danger"> · Allergy: {p.allergies.join(", ")}</span>}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{r.short}</p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <EwsBadge ews={r.ews} size="md" />
          <span className="tabular text-[11px] text-muted-foreground">Vitals {fmtTime(r.latest.at)}</span>
        </div>
        {flagged && (
          <p className={cn("mt-2 flex items-start gap-1.5 rounded-lg px-2.5 py-2 text-xs leading-snug", r.ews.band === "high" ? "bg-danger-soft/60 text-danger" : "bg-warning-soft/60 text-warning")}>
            <TriangleAlert aria-hidden className="mt-px size-3.5 shrink-0" />
            <span>
              <span className="font-semibold">{ewsMeta[r.ews.band].action}.</span> <span className="text-foreground/80">{r.ews.parts.map((x) => x.replace(/ \(\+\d\)/, "")).join(" · ")}</span>
            </span>
          </p>
        )}

        <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
          <div className="rounded-lg bg-surface px-2.5 py-2">
            <p className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
              <ListChecks aria-hidden className="size-3.5" /> Tasks due
            </p>
            <p className="tabular text-base leading-tight font-semibold">{r.tasks.length}</p>
          </div>
          <div className={cn("rounded-lg px-2.5 py-2", meds.length ? "bg-warning-soft/50" : "bg-surface")}>
            <p className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
              <Pill aria-hidden className="size-3.5" /> Meds, next hour
            </p>
            <p className="tabular text-base leading-tight font-semibold">{meds.length}</p>
          </div>
        </div>
        <p className="mt-2 truncate text-[11px] text-muted-foreground">{r.tasks[0] ? `Next: ${r.tasks[0].text}` : "No tasks due"}</p>
      </Link>
    </motion.li>
  );
}
