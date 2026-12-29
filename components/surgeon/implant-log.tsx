"use client";

// SUR-04: Implant and consumables log. Each implant from the operation note is linked to its
// stock batch and to the insurance package code, with a cover check. An alert shows when an
// implant is not covered by the patient's package.

import { useState } from "react";
import { motion } from "framer-motion";
import { Barcode, Check, Link2, Loader2, PackageX, ScanLine, ShieldAlert, UserRound } from "lucide-react";
import { SourceChips } from "@/components/ai/citations";
import { Meter, Panel, RuleTag, StatusPill } from "@/components/kit";
import { payerLabel } from "@/components/patient/patient-drawer";
import { Button } from "@/components/ui/button";
import type { ImplantItem } from "@/data/surgeon";
import type { SurgeonCase } from "@/lib/adapters/surgeon";
import { fmtTime, inr } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { K } from "@/lib/store/keys";
import type { Patient } from "@/lib/types";
import { cn } from "@/lib/utils";

type Choice = null | "standard" | "informed";

export function ImplantLog({ detail, patient }: { detail: SurgeonCase; patient: Patient }) {
  const { plan, capCitation } = detail;
  const caseId = detail.case.id;
  const [choice, setChoice] = useShared<Choice>(`surgeon:uncovered:${caseId}`, null);
  const [scanTimes, setScanTimes] = useShared<Record<string, string>>(`surgeon:scans:${caseId}`, {});
  const kv = useDemo((s) => s.kv);
  const [scanning, setScanning] = useState<string | null>(null);

  const unc = plan.uncovered;
  // If the patient was informed and keeps the premium item, it replaces the standard one in the log.
  const items: ImplantItem[] = plan.items.map((it) => (unc && choice === "informed" && it.id === unc.replacesId ? { ...it, name: unc.name.split(",")[0], detail: "Size D, right · patient pays the difference", price: unc.price } : it));
  const implants = items.filter((i) => i.kind === "implant");
  const implantTotal = implants.reduce((n, i) => n + i.price, 0);
  const standardTotal = plan.items.filter((i) => i.kind === "implant").reduce((n, i) => n + i.price, 0);
  const premiumTotal = unc ? standardTotal - (plan.items.find((i) => i.id === unc.replacesId)?.price ?? 0) + unc.price : 0;
  const over = plan.cap && unc ? premiumTotal - plan.cap : 0;
  const payer = payerLabel(patient);
  const isUsed = (serial: string) => kv[K.implantStatus(serial)] === "used";

  const scan = (it: ImplantItem) => {
    setScanning(it.id);
    window.setTimeout(() => {
      setScanning(null);
      const demo = useDemo.getState();
      demo.setKV(K.implantStatus(it.serial), "used");
      setScanTimes((prev) => ({ ...prev, [it.serial]: new Date().toISOString() }));
      demo.addTimeline(patient.id, `${it.kind === "implant" ? "Implant" : "Consumable"} scanned to patient: ${it.name} (serial ${it.serial}, batch ${it.batch})`, { refId: it.serial });
      if (it.kind === "implant") {
        useGame.getState().track("implant.logged");
        useGame.getState().award("careAction", "Scanned an implant to the patient", { refId: it.serial, once: true });
      }
    }, 900);
  };

  const useStandard = () => {
    setChoice("standard");
    // A cover gap cleared before the case counts towards "Clear all pre-op gaps" (the OT list has 2 routable gaps; the mission needs 3).
    useGame.getState().track("ot.gapRouted");
    useDemo.getState().addAudit({
      action: "acknowledged",
      targetId: `implant-cover-${caseId}`,
      target: `Implant cover check · ${patient.name}`,
      sources: capCitation ? [`${capCitation.title} · ${capCitation.section}`] : [],
      note: `Alternative chosen: standard component within the package cap (${unc?.name} not used)`,
    });
  };

  const informPatient = () => {
    if (!unc) return;
    setChoice("informed");
    useGame.getState().track("ot.gapRouted");
    const demo = useDemo.getState();
    demo.addTask({ toCohort: "caseworker", patientId: patient.id, text: `Please counsel ${patient.name} and family before surgery: ${unc.name} is ${inr(over)} above the ${payer} implant cap. Take written consent for the difference, or the standard component will be used.` });
    demo.addTimeline(patient.id, `Implant cover alert: ${unc.name} is ${inr(over)} above the package cap. Case worker asked to inform the patient`);
    demo.addAudit({
      action: "acknowledged",
      targetId: `implant-cover-${caseId}`,
      target: `Implant cover check · ${patient.name}`,
      sources: capCitation ? [`${capCitation.title} · ${capCitation.section}`] : [],
      note: `Patient to be informed of ${inr(over)} not covered`,
    });
  };

  const coverFor = (it: ImplantItem): { tone: "success" | "warning" | "danger" | "neutral"; text: string } => {
    if (plan.coverPending) return { tone: "warning", text: "Cover not confirmed" };
    if (plan.packageCode === "Self-pay") return { tone: "neutral", text: "In signed estimate" };
    if (unc && choice === "informed" && it.id === unc.replacesId) return { tone: "danger", text: `${inr(over)} above cap` };
    return { tone: "success", text: it.kind === "implant" ? "Covered" : "In package" };
  };

  return (
    <div className="space-y-4" data-testid="implant-log">
      {/* SUR-04 alert: implant not covered by the package */}
      {unc && plan.cap && choice === null && (
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} role="alert" data-testid="implant-alert" className="rounded-xl border border-danger/30 bg-danger-soft/50 p-4">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-danger-soft text-danger">
              <ShieldAlert aria-hidden className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-danger">Not covered: {inr(over)} above package cap</h2>
                <RuleTag>Policy rule check</RuleTag>
              </div>
              <p className="mt-1 max-w-3xl text-[13px] leading-relaxed text-foreground">
                <span className="font-medium">{unc.name}</span> ({inr(unc.price)}) is on the implant preference card. With it the implant set comes to <span className="tabular font-medium">{inr(premiumTotal)}</span>, against the {payer} cap of{" "}
                <span className="tabular font-medium">{inr(plan.cap)}</span> for a primary knee implant. Inform the patient, or choose the alternative.
              </p>
              {capCitation && <SourceChips citations={[capCitation]} className="mt-2.5" label="Policy" />}
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="lg" onClick={useStandard} data-testid="implant-use-standard">
                  <Check /> Use standard component (within cap)
                </Button>
                <Button size="lg" variant="outline" onClick={informPatient} data-testid="implant-inform">
                  <UserRound /> Inform patient: {inr(over)} not covered
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
      {unc && choice !== null && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3" data-testid="implant-alert-resolved">
          <StatusPill tone={choice === "standard" ? "success" : "info"} size="md">
            {choice === "standard" ? "Alternative chosen" : "Sent to Case workers"}
          </StatusPill>
          <p className="min-w-0 flex-1 text-[13px] text-muted-foreground">
            {choice === "standard"
              ? `Standard cobalt-chrome femoral component will be used. The set is within the ${payer} cap.`
              : `${unc.name} stays on the plan. The case worker will inform the patient that ${inr(over)} is not covered.`}
          </p>
          {capCitation && <SourceChips citations={[capCitation]} label={null} />}
        </div>
      )}
      {plan.coverPending && (
        <div role="status" className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning-soft/50 px-4 py-3">
          <StatusPill tone="warning" size="md">
            Cover not confirmed
          </StatusPill>
          <p className="text-[13px] leading-relaxed text-foreground">{plan.coverPending} Implants can be scanned, but the cover check stays amber until the approval arrives.</p>
        </div>
      )}

      <Panel
        title="Implant and consumables log"
        description="From the operation note. Each unit is linked to its stock batch and to the package code on the claim."
        action={
          <span className="hidden items-center gap-1.5 text-[11px] text-muted-foreground sm:flex">
            <Link2 aria-hidden className="size-3.5" /> Stores vault and claim update on scan
          </span>
        }
        flush
      >
        {/* Package summary */}
        <div className="grid gap-4 border-b border-border/70 px-4 py-3.5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center">
          <div className="min-w-0">
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Insurance package</p>
            <p className="mt-0.5 text-sm font-medium">
              <span className="tabular rounded bg-muted px-1.5 py-0.5 font-mono text-xs">{plan.packageCode}</span> <span className="ml-1">{plan.packageName}</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {payer} · {plan.coverNote}
            </p>
          </div>
          {plan.cap ? (
            <div className="min-w-0">
              <div className="flex items-baseline justify-between gap-3 text-xs">
                <span className="font-medium text-muted-foreground">Implant set against the cap</span>
                <span className="tabular font-semibold">
                  {inr(implantTotal)} <span className="font-normal text-muted-foreground">of {inr(plan.cap)}</span>
                </span>
              </div>
              <Meter value={Math.min(implantTotal, plan.cap)} max={plan.cap} tone={implantTotal > plan.cap ? "danger" : "success"} className="mt-2" label="Implant set against the package cap" />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <span className={cn("text-xs font-medium", implantTotal > plan.cap ? "text-danger" : "text-success")}>
                  {implantTotal > plan.cap ? `${inr(implantTotal - plan.cap)} above the cap: payable by the patient` : `${inr(plan.cap - implantTotal)} under the cap`}
                </span>
                {capCitation && <SourceChips citations={[capCitation]} label={null} />}
              </div>
            </div>
          ) : (
            <p className="text-xs leading-relaxed text-muted-foreground md:text-right">No implant price cap in this package. Each unit needs its sticker and invoice on the claim.</p>
          )}
        </div>

        {/* Rows */}
        <div className="hidden grid-cols-[minmax(0,1.5fr)_minmax(0,1.15fr)_minmax(0,1.25fr)_88px_150px_150px] gap-4 border-b border-border/70 bg-surface px-4 py-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase lg:grid">
          <span>Item</span>
          <span>Serial and batch</span>
          <span>Stock batch</span>
          <span className="text-right">Price</span>
          <span>Cover check</span>
          <span className="text-right">Traceability</span>
        </div>
        <ul className="divide-y divide-border/70">
          {items.map((it) => {
            const used = isUsed(it.serial);
            const cover = coverFor(it);
            const out = it.inStock === false;
            return (
              <li key={it.id} data-testid="implant-row" data-serial={it.serial} data-used={used} className="grid gap-x-4 gap-y-2.5 px-4 py-3.5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1.15fr)_minmax(0,1.25fr)_88px_150px_150px] lg:items-center">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-x-2 text-[13px] font-semibold">
                    {it.name}
                    <span className="rounded border border-border px-1 py-px text-[10px] font-medium text-muted-foreground">{it.kind === "implant" ? "Implant" : "Consumable"}</span>
                  </p>
                  {it.detail && <p className="mt-0.5 text-xs text-muted-foreground">{it.detail}</p>}
                </div>
                <div className="min-w-0 text-xs">
                  <p className="flex items-center gap-1.5 font-mono text-[12px] font-medium text-foreground">
                    <Barcode aria-hidden className="size-3.5 shrink-0 text-muted-foreground" /> {it.serial}
                  </p>
                  <p className="mt-0.5 text-muted-foreground">
                    Batch <span className="font-mono">{it.batch}</span> · exp {it.expiry}
                  </p>
                </div>
                <div className="min-w-0 text-xs">
                  <p className={cn("leading-snug", out ? "font-medium text-danger" : "text-foreground")}>{it.stockRef}</p>
                  <p className="mt-0.5 text-muted-foreground">
                    Package <span className="font-mono">{plan.packageCode}</span>
                  </p>
                </div>
                <p className="tabular text-[13px] font-medium lg:text-right">{inr(it.price)}</p>
                <div>
                  <StatusPill tone={cover.tone}>{cover.text}</StatusPill>
                </div>
                <div className="flex lg:justify-end">
                  {used ? (
                    <StatusPill tone="success" size="md" icon={Check}>
                      Scanned{scanTimes[it.serial] ? ` ${fmtTime(scanTimes[it.serial])}` : ""}
                    </StatusPill>
                  ) : out ? (
                    <StatusPill tone="danger" size="md" icon={PackageX}>
                      Not in stock
                    </StatusPill>
                  ) : (
                    <Button variant="outline" size="lg" disabled={scanning !== null} onClick={() => scan(it)} data-testid="implant-scan">
                      {scanning === it.id ? <Loader2 className="animate-spin" /> : <ScanLine />}
                      {scanning === it.id ? "Scanning" : "Scan to patient"}
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="border-t border-border/70 px-4 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
          A scan links the unit to {patient.name} ({patient.uhid}), marks it used in the Stores implant vault and adds the sticker details to the claim. Prices are sample figures.
        </p>
      </Panel>
    </div>
  );
}
