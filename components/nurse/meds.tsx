"use client";

// NUR-04: Medication round. Medicines due, grouped by hour. "Scan" simulates the barcode check
// of the wristband and the medicine. A mismatch (wrong patient or dose) shows a blocking alert
// that cannot be bypassed. Marking a dose given updates the patient timeline.

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Barcode, Check, CircleAlert, Clock, Loader2, OctagonAlert, Pill, ScanLine, ShieldCheck, Watch } from "lucide-react";
import { PageHeader, Panel, StatTile, StatusPill } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { usePersona } from "@/components/shell/app-shell";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useQuery } from "@/lib/adapters/hooks";
import { nurseApi, type MedDue } from "@/lib/adapters/nurse";
import { fmtTime } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import type { Patient } from "@/lib/types";
import { cn } from "@/lib/utils";
import { MEDS_GIVEN_KEY, type MedsGiven } from "./shared";

type Med = MedDue & { patient: Patient };
/** Scan result per medicine id: "match", or "recheck" after a blocked mismatch. */
type Scans = Record<string, "match" | "recheck">;

const slotMeta: Record<number, { title: string; tone: "danger" | "warning" | "neutral" }> = {
  [-1]: { title: "Earlier this shift", tone: "danger" },
  0: { title: "Due now", tone: "warning" },
  1: { title: "Next hour", tone: "neutral" },
};

export function MedRound() {
  const persona = usePersona();
  const meds = useQuery("nurse:meds", () => nurseApi.meds());
  const [given, setGiven] = useShared<MedsGiven>(MEDS_GIVEN_KEY, {});
  const [scans, setScans] = useShared<Scans>("nurse:medScans", {});
  const [scanning, setScanning] = useState<{ id: string; step: 1 | 2 } | null>(null);
  const [blocked, setBlocked] = useState<Med | null>(null);

  const givenAt = (m: Med) => m.seededGivenAt ?? given[m.id]?.at;
  const dueNow = (meds ?? []).filter((m) => m.slot <= 0);
  const doneNow = dueNow.filter((m) => givenAt(m)).length;
  const overdue = (meds ?? []).filter((m) => m.slot < 0 && !givenAt(m)).length;

  const scan = (m: Med) => {
    if (scanning) return;
    setScanning({ id: m.id, step: 1 });
    window.setTimeout(() => setScanning({ id: m.id, step: 2 }), 550);
    window.setTimeout(() => {
      setScanning(null);
      // The seeded row fails its first scan; after "Cancel and recheck" the right medicine matches.
      if (m.mismatch && scans[m.id] !== "recheck") {
        setBlocked(m);
        useDemo.getState().addAudit({ action: "flagged", targetId: `med-${m.id}`, target: `Medication scan · ${m.patient.name}`, sources: ["Medication chart", "Barcode scan"], note: `Blocked: ordered ${m.mismatch.ordered}, scanned ${m.mismatch.scanned}` });
        return;
      }
      setScans((prev) => ({ ...prev, [m.id]: "match" }));
    }, 1150);
  };

  const recheck = () => {
    if (!blocked) return;
    setScans((prev) => ({ ...prev, [blocked.id]: "recheck" }));
    useDemo.getState().addTimeline(blocked.patient.id, `Medication scan blocked a mismatch (${blocked.mismatch?.scanned} scanned for an order of ${blocked.drug} ${blocked.dose}). Not given; rechecking`);
    setBlocked(null);
  };

  const markGiven = (m: Med) => {
    const at = new Date().toISOString();
    setGiven((prev) => ({ ...prev, [m.id]: { at, by: persona.name } }));
    useDemo.getState().addTimeline(m.patient.id, `Medicine given: ${m.drug} ${m.dose}, ${m.route.toLowerCase()} (wristband and medicine scanned)`, { refId: `med-${m.id}` });
    useGame.getState().track("med.given");
  };

  const groups = [-1, 0, 1].map((slot) => ({ slot, list: (meds ?? []).filter((m) => m.slot === slot) })).filter((g) => g.list.length);

  return (
    <div>
      <PageHeader title="Medication round" description="Medicines due, by time. Scan the patient's wristband and the medicine before giving. A mismatch stops the dose." eyebrow={<span>Ward 3B · {persona.name}</span>} />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <StatTile label="Given this hour" value={meds ? `${doneNow} of ${dueNow.length}` : "–"} sub="charted with a scan" icon={Check} tone="success" />
        <StatTile label="Overdue" value={meds ? overdue : "–"} sub={overdue ? "give or record the reason" : "nothing overdue"} icon={Clock} tone={overdue ? "danger" : "success"} />
        <StatTile label="Barcode check" value="On" sub="wristband + medicine, every dose" icon={ShieldCheck} tone="brand" />
      </div>

      <div className="space-y-5">
        {!meds && <div className="h-72 animate-pulse rounded-xl bg-muted/60" />}
        {groups.map((g) => {
          const meta = slotMeta[g.slot];
          const left = g.list.filter((m) => !givenAt(m)).length;
          return (
            <Panel
              key={g.slot}
              title={
                <span className="flex items-center gap-2">
                  <span className="tabular">{fmtTime(g.list[0].due).replace(/:\d\d/, ":00")}</span>
                  <span className="font-normal text-muted-foreground">· {meta.title}</span>
                </span>
              }
              action={
                left ? (
                  <StatusPill tone={meta.tone} icon={Clock}>
                    {left} to give
                  </StatusPill>
                ) : (
                  <StatusPill tone="success">All given</StatusPill>
                )
              }
              flush
              data-testid="med-group"
            >
              <ul className="divide-y divide-border/70">
                {g.list.map((m) => (
                  <MedRow key={m.id} m={m} givenAt={givenAt(m)} givenBy={given[m.id]?.by ?? persona.name} scan={scans[m.id]} scanning={scanning?.id === m.id ? scanning.step : null} busy={!!scanning} onScan={() => scan(m)} onGiven={() => markGiven(m)} />
                ))}
              </ul>
            </Panel>
          );
        })}
      </div>

      {/* Blocking alert: it cannot be dismissed by clicking outside or with Escape, and there is no "give anyway". */}
      <Dialog open={!!blocked}>
        <DialogContent showCloseButton={false} onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()} className="sm:max-w-lg" data-testid="mismatch-dialog">
          {blocked?.mismatch && (
            <>
              <DialogHeader>
                <span className="mb-1 grid size-12 place-items-center rounded-full bg-danger-soft text-danger">
                  <OctagonAlert aria-hidden className="size-6" />
                </span>
                <DialogTitle className="text-lg text-danger">Do not give: {blocked.mismatch.kind === "dose" ? "wrong dose" : "wrong patient"}</DialogTitle>
                <DialogDescription className="text-sm leading-relaxed text-foreground">
                  {blocked.mismatch.detail} Bed {blocked.patient.bed}, {blocked.patient.name}.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-surface p-3">
                  <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Ordered</p>
                  <p className="mt-0.5 text-sm font-semibold">{blocked.mismatch.ordered}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-success">
                    <Check aria-hidden className="size-3.5" /> Wristband matches the patient
                  </p>
                </div>
                <div className="rounded-xl border border-danger/40 bg-danger-soft/50 p-3">
                  <p className="text-[11px] font-medium tracking-wide text-danger uppercase">Scanned</p>
                  <p className="mt-0.5 text-sm font-semibold">{blocked.mismatch.scanned}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-danger">
                    <CircleAlert aria-hidden className="size-3.5" /> Does not match the order
                  </p>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">This check cannot be skipped. The blocked scan is recorded in the audit trail. Take the right medicine and scan again.</p>
              <DialogFooter>
                <Button className="h-11 w-full px-5" onClick={recheck} data-testid="mismatch-recheck">
                  Cancel and recheck
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function MedRow({ m, givenAt, givenBy, scan, scanning, busy, onScan, onGiven }: { m: Med; givenAt?: string; givenBy: string; scan?: "match" | "recheck"; scanning: 1 | 2 | null; busy: boolean; onScan: () => void; onGiven: () => void }) {
  const overdue = m.slot < 0 && !givenAt;
  return (
    <li data-testid="med-row" data-med={m.id} data-state={givenAt ? "given" : scan ?? "due"} className={cn("grid items-center gap-x-4 gap-y-3 px-4 py-3 md:grid-cols-[84px_minmax(0,1fr)_minmax(0,1.1fr)_auto]", givenAt && "bg-surface/60")}>
      <div className="flex items-center gap-3 md:block">
        <p className={cn("tabular text-[15px] leading-tight font-semibold", overdue && "text-danger")}>{fmtTime(m.due)}</p>
        {overdue && (
          <StatusPill tone="danger" className="md:mt-1">
            Overdue
          </StatusPill>
        )}
      </div>

      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-11 shrink-0 flex-col items-center justify-center rounded-lg bg-brand-soft text-brand-strong">
          <span className="text-[8.5px] leading-none font-semibold tracking-wider uppercase opacity-80">Bed</span>
          <span className="tabular text-base leading-tight font-semibold">{m.patient.bed}</span>
        </span>
        <div className="min-w-0">
          <PatientLink id={m.patient.id} name={m.patient.name} className="block truncate text-sm" />
          <p className="truncate text-xs text-muted-foreground">
            {m.patient.age} {m.patient.sex}
            {m.patient.allergies.length > 0 && <span className="font-medium text-danger"> · Allergy: {m.patient.allergies.join(", ")}</span>}
          </p>
        </div>
      </div>

      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
          <Pill aria-hidden className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold">
            {m.drug} <span className="tabular">{m.dose}</span>
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {m.route}
            {m.note ? ` · ${m.note}` : ""}
          </p>
        </div>
      </div>

      <div className="flex min-h-11 flex-wrap items-center gap-2 md:min-w-[250px] md:justify-end">
        <AnimatePresence mode="wait" initial={false}>
          {givenAt ? (
            <motion.div key="given" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="md:text-right">
              <StatusPill tone="success" size="md">
                Given {fmtTime(givenAt)}
              </StatusPill>
              <p className="mt-1 text-[11px] text-muted-foreground">{givenBy} · scan verified</p>
            </motion.div>
          ) : scanning ? (
            <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2" data-testid="med-scanning">
              <ScanChip icon={Watch} label="Wristband" done={scanning === 2} />
              <ScanChip icon={Barcode} label="Medicine" done={false} active={scanning === 2} />
            </motion.div>
          ) : scan === "match" ? (
            <motion.div key="match" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap items-center gap-2">
              <StatusPill tone="success" size="md" icon={ShieldCheck}>
                Scan matched
              </StatusPill>
              <Button className="h-11 px-5" onClick={onGiven} data-testid="med-given">
                <Check /> Mark given
              </Button>
            </motion.div>
          ) : (
            <motion.div key="due" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap items-center gap-2">
              {scan === "recheck" && <StatusPill tone="danger" size="md">Mismatch: recheck</StatusPill>}
              <Button variant={scan === "recheck" ? "default" : "outline"} className="h-11 px-5" disabled={busy} onClick={onScan} data-testid="med-scan">
                <ScanLine /> {scan === "recheck" ? "Scan again" : "Scan"}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </li>
  );
}

function ScanChip({ icon: I, label, done, active = true }: { icon: typeof Watch; label: string; done: boolean; active?: boolean }) {
  return (
    <span className={cn("inline-flex h-11 items-center gap-2 rounded-lg border px-3 text-xs font-medium", done ? "border-success/30 bg-success-soft text-success" : active ? "border-brand/40 bg-brand-soft/60 text-brand-strong" : "border-border text-muted-foreground")}>
      {done ? <Check aria-hidden className="size-4" /> : active ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <I aria-hidden className="size-4" />}
      {label}
    </span>
  );
}
