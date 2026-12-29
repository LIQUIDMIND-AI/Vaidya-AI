"use client";

// PH-03 / STOCK-04: Procurement and imports desk (shared by Pharmacy and Stores).

import { useState } from "react";
import { ClipboardCheck, FileWarning, Globe, Landmark, ShieldAlert } from "lucide-react";
import { EngineLabel, Illustrative, PageHeader, Panel, StatTile, StatusPill, comingSoon } from "@/components/kit";
import { IMPORTS_KEY, ImportDetail, PoStatus, type ImportStates } from "@/components/pharmacy/imports-desk";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { dutyFor } from "@/data/pharmacy";
import { useQuery } from "@/lib/adapters/hooks";
import { pharmacyApi } from "@/lib/adapters/pharmacy";
import { inr } from "@/lib/format";
import { useShared } from "@/lib/store/demo";
import { cn } from "@/lib/utils";

export default function ProcurementPage() {
  const pos = useQuery("pharmacy:pos", () => pharmacyApi.purchaseOrders());
  const [states] = useShared<ImportStates>(IMPORTS_KEY, {});
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "imported">("all");

  const imported = (pos ?? []).filter((p) => p.import);
  const reviewed = imported.filter((p) => states[p.id]?.reviewed).length;
  const duty = imported.reduce((n, p) => {
    const imp = p.import!;
    const hs = [imp.hs.suggested, ...imp.hs.alternatives].find((o) => o.code === states[p.id]?.hs) ?? imp.hs.suggested;
    return n + dutyFor(imp.assessableValue, hs).total;
  }, 0);
  const docIssues = imported.filter((p) => p.import!.docs.some((d) => !d.pass)).length;
  const vendorReview = imported.filter((p) => p.import!.screening.status === "review" && !states[p.id]?.screening).length;

  const list = (pos ?? []).filter((p) => filter === "all" || p.import);
  const po = (pos ?? []).find((p) => p.id === selected) ?? pos?.[0];

  return (
    <div>
      <PageHeader
        eyebrow={
          <>
            <EngineLabel engine="TariffIQ" /> <EngineLabel engine="TradeGuard" /> <EngineLabel engine="Dwarpal" />
            <span className="hidden sm:inline">The same engines LiquidMind runs for trade filings</span>
          </>
        }
        title="Procurement & imports"
        description="Purchase orders for the pharmacy and the stores. Every imported device line gets an HS code with a duty estimate, a document check before filing, and a vendor screening."
        actions={
          <Button size="lg" variant="outline" onClick={() => comingSoon("Raising a new purchase order")}>
            New purchase order
          </Button>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Imported lines reviewed" value={`${reviewed} of ${imported.length || 4}`} sub="HS code, documents and vendor checked" icon={ClipboardCheck} tone={reviewed === imported.length && imported.length ? "success" : "brand"} />
        <StatTile
          label="Duty estimate, open imports"
          value={
            <span className="flex items-center gap-2">
              {inr(duty, { compact: true })} <Illustrative />
            </span>
          }
          sub="BCD, cess and IGST on 4 lines"
          icon={Landmark}
          tone="info"
          hint="Estimated from the assessable value and the HS code on each line. Changes when you change a code. Final duty is assessed by customs."
        />
        <StatTile label="Document sets with gaps" value={docIssues} sub="Found before filing, not at the port" icon={FileWarning} tone={docIssues ? "danger" : "success"} />
        <StatTile label="Vendors needing review" value={vendorReview} sub={vendorReview ? "Name similar to a listed supplier" : "All screened vendors are clear"} icon={ShieldAlert} tone={vendorReview ? "warning" : "success"} />
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[24rem_minmax(0,1fr)]">
        <Panel
          title="Purchase orders"
          description="Imported lines first."
          flush
          data-testid="po-list"
          action={
            <div className="flex gap-1" role="tablist" aria-label="Filter purchase orders">
              {(
                [
                  ["all", `All ${pos?.length ?? ""}`],
                  ["imported", `Imported ${imported.length || ""}`],
                ] as const
              ).map(([id, label]) => (
                <button key={id} type="button" role="tab" aria-selected={filter === id} onClick={() => setFilter(id)} className={cn("rounded-md px-2 py-1 text-xs font-medium transition-colors", filter === id ? "bg-brand-soft text-brand-strong" : "text-muted-foreground hover:bg-muted")}>
                  {label}
                </button>
              ))}
            </div>
          }
        >
          {!pos ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : (
            <ul className="divide-y divide-border/70">
              {list.map((p) => {
                const st = states[p.id];
                const active = p.id === po?.id;
                const issues = p.import ? p.import.docs.filter((d) => !d.pass).length + (p.import.screening.status === "review" && !st?.screening ? 1 : 0) : 0;
                return (
                  <li key={p.id}>
                    <button type="button" onClick={() => setSelected(p.id)} aria-current={active} data-testid="po-row" data-po={p.id} className={cn("relative block w-full px-4 py-3 text-left transition-colors hover:bg-muted/50", active && "bg-brand-soft/50 hover:bg-brand-soft/50")}>
                      {active && <span aria-hidden className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-brand" />}
                      <span className="flex items-center justify-between gap-2">
                        <span className="tabular font-mono text-[11px] font-medium text-muted-foreground">{p.id}</span>
                        <span className="tabular text-xs font-semibold text-foreground">{inr(p.value)}</span>
                      </span>
                      <span className="mt-0.5 block truncate text-[13px] font-medium text-foreground">{p.item}</span>
                      <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                        {p.qty} · {p.vendor}
                      </span>
                      <span className="mt-2 flex flex-wrap items-center gap-1.5">
                        <PoStatus po={p} />
                        {p.import &&
                          (st?.reviewed ? (
                            <StatusPill tone="success" icon={ClipboardCheck}>
                              Reviewed
                            </StatusPill>
                          ) : issues > 0 ? (
                            <StatusPill tone="warning">
                              {issues} to check
                            </StatusPill>
                          ) : (
                            <StatusPill tone="info" icon={Globe}>
                              Import · to review
                            </StatusPill>
                          ))}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
        {po ? <ImportDetail key={po.id} po={po} /> : <Skeleton className="h-96 w-full rounded-xl" />}
      </div>
    </div>
  );
}
