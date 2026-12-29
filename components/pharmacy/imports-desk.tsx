"use client";

// PH-03 / STOCK-04: Procurement and imports desk. Each imported line shows a suggested HS code with a
// duty estimate (TariffIQ), an import-document check (TradeGuard) and a vendor screening status (Dwarpal).

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CircleAlert, CircleCheck, ClipboardCheck, FileCheck2, FileWarning, Globe, Landmark, Mail, MapPin, PenLine, Plane, ScanSearch, ShieldAlert, ShieldCheck, Truck, Undo2 } from "lucide-react";
import { EngineLabel, Illustrative, Meter, Panel, StatusPill, comingSoon } from "@/components/kit";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { CESS_ON_BCD, dutyFor, type HsOption, type PurchaseOrder } from "@/data/pharmacy";
import { fmtDate, fmtTime, inr, timeAgo } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";

export interface ImportState {
  hs?: string;
  hsDecision?: "accepted" | "changed";
  docRequested?: string;
  screening?: "cleared" | "held";
  reviewed?: string;
}
export type ImportStates = Record<string, ImportState>;
export const IMPORTS_KEY = "pharmacy:imports";

const statusTone = { Draft: "neutral", "Sent to vendor": "info", "In transit": "info", "At customs": "warning", Received: "success" } as const;
const statusIcon = { Draft: PenLine, "Sent to vendor": Mail, "In transit": Truck, "At customs": Landmark, Received: Check } as const;

export function PoStatus({ po }: { po: PurchaseOrder }) {
  return (
    <StatusPill tone={statusTone[po.status]} icon={statusIcon[po.status]}>
      {po.status}
    </StatusPill>
  );
}

function SectionHead({ step, title, engine, children }: { step: number; title: string; engine: "TariffIQ" | "TradeGuard" | "Dwarpal"; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border/70 px-4 py-2.5">
      <span className="tabular grid size-5 place-items-center rounded-full bg-muted text-[10.5px] font-semibold text-muted-foreground">{step}</span>
      <h3 className="text-[13px] font-semibold text-foreground">{title}</h3>
      <EngineLabel engine={engine} />
      <div className="ml-auto flex items-center gap-2">{children}</div>
    </div>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* 1. HS code and duty (TariffIQ)                                                             */
/* ----------------------------------------------------------------------------------------- */

function HsSection({ po, st, update }: { po: PurchaseOrder; st: ImportState; update: (p: Partial<ImportState>) => void }) {
  const imp = po.import!;
  const [choosing, setChoosing] = useState(false);
  const options = [imp.hs.suggested, ...imp.hs.alternatives];
  const current = options.find((o) => o.code === st.hs) ?? imp.hs.suggested;
  const duty = dutyFor(imp.assessableValue, current);
  const suggestedDuty = dutyFor(imp.assessableValue, imp.hs.suggested);
  const isSuggested = current.code === imp.hs.suggested.code;

  const decide = (o: HsOption) => {
    const changed = o.code !== imp.hs.suggested.code;
    update({ hs: o.code, hsDecision: changed ? "changed" : "accepted" });
    useDemo.getState().addAudit({
      action: changed ? "edited" : "approved",
      targetId: `import-${po.id}`,
      target: `HS code suggestion · ${po.item}`,
      sources: ["Customs tariff (placeholder)"],
      note: changed ? `Changed from ${imp.hs.suggested.code} to ${o.code}` : `Accepted ${o.code}`,
    });
    toast({ kind: "info", title: changed ? `HS code changed to ${o.code}` : `HS code ${o.code} accepted`, body: "Logged with your name in the audit trail." });
    setChoosing(false);
  };

  const rows: [string, string, number][] = [
    ["Basic customs duty (BCD)", `${current.bcd}% of assessable value`, duty.bcd],
    ["Cess (social welfare surcharge)", `${CESS_ON_BCD * 100}% of BCD`, duty.cess],
    ["IGST", `${current.igst}% of value + BCD + cess`, duty.igst],
  ];

  return (
    <section className="overflow-hidden rounded-xl border border-border" data-testid="import-hs">
      <SectionHead step={1} title="HS code and duty estimate" engine="TariffIQ">
        {st.hsDecision && (
          <StatusPill tone={st.hsDecision === "accepted" ? "success" : "info"} icon={Check}>
            {st.hsDecision === "accepted" ? "Accepted" : "Changed by you"}
          </StatusPill>
        )}
      </SectionHead>
      <div className="grid gap-x-6 gap-y-4 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,19rem)]">
        <div className="min-w-0">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{isSuggested ? "Suggested HS code" : "HS code chosen by you"}</p>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="tabular font-mono text-2xl font-semibold tracking-tight text-foreground" data-testid="hs-code">
              {current.code}
            </span>
            <span className="text-[13px] text-foreground/80">{current.description}</span>
          </div>
          {isSuggested ? (
            <>
              <div className="mt-3 flex max-w-xs items-center gap-2.5">
                <Meter value={imp.hs.confidence} tone={imp.hs.confidence >= 85 ? "success" : "warning"} label="Confidence" />
                <span className="tabular shrink-0 text-xs font-medium text-foreground">{imp.hs.confidence}% confidence</span>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
                <span className="font-medium text-foreground">Why: </span>
                {imp.hs.reason}
              </p>
            </>
          ) : (
            <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
              Vaidya suggested <span className="tabular font-medium text-foreground">{imp.hs.suggested.code}</span> ({imp.hs.suggested.description}). Your change is logged. Duty differs by{" "}
              <span className="tabular font-medium text-foreground">{inr(Math.abs(duty.total - suggestedDuty.total))}</span> {duty.total > suggestedDuty.total ? "more" : "less"} than the suggested code.
            </p>
          )}

          <AnimatePresence initial={false}>
            {choosing && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="mt-3 space-y-1.5" role="radiogroup" aria-label="Choose an HS code">
                  {options.map((o) => {
                    const d = dutyFor(imp.assessableValue, o);
                    return (
                      <button
                        key={o.code}
                        type="button"
                        role="radio"
                        aria-checked={o.code === current.code}
                        data-testid="hs-option"
                        onClick={() => decide(o)}
                        className={cn("flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors", o.code === current.code ? "border-brand bg-brand-soft/50" : "border-border hover:bg-muted/60")}
                      >
                        <span className="tabular w-24 shrink-0 font-mono text-[13px] font-semibold">{o.code}</span>
                        <span className="min-w-0 flex-1 text-xs text-muted-foreground">
                          {o.description}
                          {o.code === imp.hs.suggested.code && <span className="ml-1.5 font-medium text-brand">Suggested</span>}
                        </span>
                        <span className="tabular shrink-0 text-xs font-medium text-foreground">{inr(d.total)} duty</span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-4 flex flex-wrap gap-2">
            {!st.hsDecision && (
              <Button size="lg" onClick={() => decide(imp.hs.suggested)} data-testid="hs-accept">
                <Check /> Accept code
              </Button>
            )}
            <Button size="lg" variant="outline" onClick={() => setChoosing((c) => !c)} data-testid="hs-change">
              {choosing ? "Close" : st.hsDecision ? "Change code" : "Change code"}
            </Button>
            {st.hsDecision === "changed" && (
              <Button size="lg" variant="ghost" onClick={() => decide(imp.hs.suggested)}>
                <Undo2 /> Back to suggested
              </Button>
            )}
          </div>
        </div>

        <div className="self-start rounded-xl bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-foreground">Duty estimate</p>
            <Illustrative />
          </div>
          <dl className="mt-3 space-y-2 text-[13px]">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">Assessable value (CIF)</dt>
              <dd className="tabular font-medium">{inr(imp.assessableValue)}</dd>
            </div>
            {rows.map(([label, basis, amount]) => (
              <div key={label} className="flex items-baseline justify-between gap-3">
                <dt className="min-w-0">
                  <span className="text-foreground">{label}</span>
                  <span className="block text-[11px] text-muted-foreground">{basis}</span>
                </dt>
                <dd className="tabular font-medium">{inr(amount)}</dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-3 border-t border-border pt-2">
              <dt className="font-semibold">Total duty</dt>
              <dd className="tabular text-base font-semibold" data-testid="duty-total">
                {inr(duty.total)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 text-xs text-muted-foreground">
              <dt>Landed cost</dt>
              <dd className="tabular">{inr(imp.assessableValue + duty.total)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* 2. Import documents (TradeGuard)                                                           */
/* ----------------------------------------------------------------------------------------- */

function DocsSection({ po, st, update }: { po: PurchaseOrder; st: ImportState; update: (p: Partial<ImportState>) => void }) {
  const docs = po.import!.docs;
  const failed = docs.filter((d) => !d.pass);
  return (
    <section className="overflow-hidden rounded-xl border border-border" data-testid="import-docs">
      <SectionHead step={2} title="Import-document check" engine="TradeGuard">
        {failed.length === 0 ? (
          <StatusPill tone="success" icon={FileCheck2}>
            {docs.length} of {docs.length} pass
          </StatusPill>
        ) : (
          <StatusPill tone="danger" icon={FileWarning}>
            {failed.length} of {docs.length} need attention
          </StatusPill>
        )}
      </SectionHead>
      <ul className="divide-y divide-border/70">
        {docs.map((d) => (
          <li key={d.name} className="flex items-start gap-3 px-4 py-2.5">
            {d.pass ? <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-success" /> : <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-danger" />}
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium text-foreground">{d.name}</p>
              <p className={cn("text-xs leading-relaxed", d.pass ? "text-muted-foreground" : "text-foreground/80")}>{d.note}</p>
            </div>
            <StatusPill tone={d.pass ? "success" : "danger"} icon={null}>
              {d.pass ? "Pass" : "Fail"}
            </StatusPill>
          </li>
        ))}
      </ul>
      {failed.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-border/70 bg-muted/40 px-4 py-3">
          {st.docRequested ? (
            <StatusPill tone="info" icon={Mail} size="md">
              Requested from the vendor at {fmtTime(st.docRequested)} · awaiting upload
            </StatusPill>
          ) : (
            <Button
              size="lg"
              variant="outline"
              data-testid="doc-request"
              onClick={() => {
                update({ docRequested: new Date().toISOString() });
                useDemo.getState().addAudit({ action: "sent", targetId: `import-${po.id}`, target: `Import documents · ${po.item}`, sources: ["Vendor document set"], note: `Requested: ${failed.map((f) => f.name).join(", ")}` });
                toast({ kind: "info", title: "Request sent to the vendor", body: `${po.vendor.split(" (")[0]} has been asked for: ${failed.map((f) => f.name.toLowerCase()).join(", ")}. (Simulated in this prototype.)` });
              }}
            >
              <Mail /> Request missing document from vendor
            </Button>
          )}
          <span className="text-[11px] text-muted-foreground">Caught before filing, so the shipment is not held at customs.</span>
        </div>
      )}
    </section>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* 3. Vendor screening (Dwarpal)                                                              */
/* ----------------------------------------------------------------------------------------- */

function VendorSection({ po, st, update }: { po: PurchaseOrder; st: ImportState; update: (p: Partial<ImportState>) => void }) {
  const s = po.import!.screening;
  const review = s.status === "review";
  const decide = (d: "cleared" | "held") => {
    update({ screening: d });
    useDemo.getState().addAudit({ action: d === "cleared" ? "acknowledged" : "flagged", targetId: `vendor-${po.id}`, target: `Vendor screening · ${po.vendor}`, sources: [s.list], note: d === "cleared" ? "Reviewed: a different company. Cleared to proceed." : "Purchase order held; sent to the purchase committee." });
    toast({ kind: "info", title: d === "cleared" ? "Vendor cleared after review" : "Purchase order on hold", body: d === "cleared" ? "Your review is saved with the screening record." : "The purchase committee will see this in its next list." });
  };
  return (
    <section className="overflow-hidden rounded-xl border border-border" data-testid="import-vendor">
      <SectionHead step={3} title="Vendor screening" engine="Dwarpal">
        {review ? (
          st.screening === "cleared" ? (
            <StatusPill tone="success" icon={ShieldCheck}>
              Clear after review
            </StatusPill>
          ) : st.screening === "held" ? (
            <StatusPill tone="danger" icon={ShieldAlert}>
              On hold
            </StatusPill>
          ) : (
            <StatusPill tone="warning" icon={ShieldAlert}>
              Needs review
            </StatusPill>
          )
        ) : (
          <StatusPill tone="success" icon={ShieldCheck}>
            Clear
          </StatusPill>
        )}
      </SectionHead>
      <div className="flex items-start gap-3 p-4">
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", review && !st.screening ? "bg-warning-soft text-warning" : "bg-success-soft text-success")}>
          <ScanSearch aria-hidden className="size-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium text-foreground">
            {po.vendor}: {s.summary.toLowerCase()}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {s.matched ?? "Company name, directors and address were checked. Nothing matched."} Checked against the {s.list}, {timeAgo(s.checkedAt)}.
          </p>
          {review && !st.screening && (
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="lg" variant="outline" onClick={() => decide("cleared")} data-testid="vendor-clear">
                <ShieldCheck /> Different company: clear
              </Button>
              <Button size="lg" variant="outline" onClick={() => decide("held")}>
                Hold the order
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* Detail                                                                                     */
/* ----------------------------------------------------------------------------------------- */

export function ImportDetail({ po }: { po: PurchaseOrder }) {
  const [all, setAll] = useShared<ImportStates>(IMPORTS_KEY, {});
  const st = all[po.id] ?? {};
  const update = (p: Partial<ImportState>) => setAll((prev) => ({ ...prev, [po.id]: { ...prev[po.id], ...p } }));
  const imp = po.import;

  const head = (
    <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="tabular font-mono font-medium text-foreground">{po.id}</span>
          <PoStatus po={po} />
          {imp && (
            <StatusPill tone="info" icon={Globe}>
              Imported device
            </StatusPill>
          )}
        </p>
        <h2 className="mt-1.5 text-base leading-snug font-semibold text-foreground">{po.item}</h2>
        <p className="mt-0.5 text-[13px] text-muted-foreground">
          {po.qty} · {po.vendor} · for {po.forStore}
        </p>
      </div>
      <dl className="flex shrink-0 gap-6 text-right">
        <div>
          <dt className="text-[11px] text-muted-foreground">Order value</dt>
          <dd className="tabular text-sm font-semibold">{inr(po.value)}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted-foreground">{po.status === "Received" ? "Status" : "Expected in"}</dt>
          <dd className="tabular text-sm font-semibold">{po.eta}</dd>
        </div>
      </dl>
    </div>
  );

  if (!imp) {
    return (
      <Panel data-testid="po-detail" data-po={po.id}>
        {head}
        <div className="mt-4 flex items-start gap-3 rounded-xl bg-surface px-4 py-3">
          <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            Domestic order raised by {po.raisedBy} on {fmtDate(po.raisedAt)}. No customs steps apply. The vendor is on the approved list and was screened when it was added.
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="lg" variant="outline" onClick={() => comingSoon("Opening the purchase order PDF")}>
            Open purchase order
          </Button>
          <Button size="lg" variant="outline" onClick={() => comingSoon("Vendor follow-up messages")}>
            <Mail /> Follow up with vendor
          </Button>
        </div>
      </Panel>
    );
  }

  return (
    <Panel data-testid="po-detail" data-po={po.id}>
      {head}
      <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
        <Plane aria-hidden className="size-3.5 text-brand" />
        {imp.origin} → {imp.port} · raised by {po.raisedBy} on {fmtDate(po.raisedAt)}
      </p>
      <div className="mt-4 space-y-3">
        <HsSection po={po} st={st} update={update} />
        <DocsSection po={po} st={st} update={update} />
        <VendorSection po={po} st={st} update={update} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border/70 pt-4">
        {st.reviewed ? (
          <StatusPill tone="success" icon={ClipboardCheck} size="md">
            Line reviewed at {fmtTime(st.reviewed)}
          </StatusPill>
        ) : (
          <Button
            size="lg"
            disabled={!st.hsDecision}
            data-testid="import-reviewed"
            onClick={() => {
              update({ reviewed: new Date().toISOString() });
              useGame.getState().track("import.reviewed");
              useGame.getState().award("careAction", "Reviewed an import line", { refId: `import-${po.id}`, once: true });
              useDemo.getState().addAudit({ action: "acknowledged", targetId: `import-${po.id}`, target: `Import line · ${po.item}`, sources: ["Customs tariff (placeholder)", "Vendor document set"], note: "HS code, documents and vendor screening reviewed" });
            }}
          >
            <ClipboardCheck /> Mark line reviewed
          </Button>
        )}
        <span className="text-xs text-muted-foreground">{st.reviewed ? "HS code, documents and vendor screening are on record for the customs broker." : !st.hsDecision ? "Accept or change the HS code first." : "Confirms you have checked all three steps."}</span>
      </div>
    </Panel>
  );
}
