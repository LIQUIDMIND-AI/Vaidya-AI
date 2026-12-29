"use client";

// PH-02: Stock and expiry. Inventory with stock, reorder level, days of cover and expiry;
// alerts for items expiring within 90 days and items likely to run out within 7 days.

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeftRight, Ban, Check, ChevronDown, Globe, Hourglass, ListOrdered, PackageSearch, Search, ShoppingCart, TrendingDown, Undo2, type LucideIcon } from "lucide-react";
import { SourceChips } from "@/components/ai/citations";
import { Illustrative, PageHeader, Panel, StatTile, StatusPill, type Tone } from "@/components/kit";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useQuery } from "@/lib/adapters/hooks";
import { cite } from "@/lib/adapters/knowledge";
import { pharmacyApi, type StockItem } from "@/lib/adapters/pharmacy";
import { fmtDate, inr, num } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";

type ActionId = "reorder" | "transfer" | "return" | "quarantine";
type Acted = Record<string, { action: ActionId; at: string }>;
type Filter = "all" | "near" | "low" | "imported" | "highAlert";

const ACTIONS: Record<ActionId, { label: string; done: string; icon: LucideIcon; tone: Tone; toast: (i: StockItem) => string }> = {
  reorder: { label: "Reorder", done: "Reorder raised", icon: ShoppingCart, tone: "info", toast: (i) => `Purchase request raised with ${i.vendor} for ${num(Math.max(i.reorderLevel * 2 - i.stock, i.reorderLevel))} ${i.unit}.` },
  transfer: { label: "Transfer to a ward that uses it", done: "Transfer booked", icon: ArrowLeftRight, tone: "info", toast: (i) => `Batch ${i.batch} will move to a ward that uses it before it expires.` },
  return: { label: "Return to vendor", done: "Return raised", icon: Undo2, tone: "neutral", toast: (i) => `Return note raised with ${i.vendor} for batch ${i.batch}.` },
  quarantine: { label: "Quarantine", done: "Quarantined", icon: Ban, tone: "neutral", toast: (i) => `Batch ${i.batch} moved to the quarantine cage with a “Do not use” label.` },
};

const DAY = 24 * 60 * 60 * 1000;
const daysTo = (iso: string) => Math.round((Date.parse(iso) - Date.now()) / DAY);
const cover = (i: StockItem) => (i.dailyUse > 0 ? i.stock / i.dailyUse : Infinity);
const isNear = (i: StockItem) => daysTo(i.expiry) <= 90;
const isLow = (i: StockItem) => cover(i) < 7;
const isHighAlert = (i: StockItem) => i.category.startsWith("High-alert");

function suggested(i: StockItem): ActionId | null {
  if (isLow(i)) return "reorder";
  if (isNear(i)) return daysTo(i.expiry) <= 30 ? "return" : "transfer";
  return null;
}

export default function StockPage() {
  const items = useQuery("pharmacy:stock", () => pharmacyApi.stock());
  const [acted, setActed] = useShared<Acted>("pharmacy:stockActions", {});
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");

  const counts = useMemo(() => {
    const list = items ?? [];
    return {
      all: list.length,
      near: list.filter(isNear).length,
      low: list.filter(isLow).length,
      imported: list.filter((i) => i.imported).length,
      highAlert: list.filter(isHighAlert).length,
      nearValue: list.filter(isNear).reduce((n, i) => n + i.stock * (i.unitCost ?? 0), 0),
      nearActed: list.filter((i) => isNear(i) && acted[i.id]).length,
      lowActed: list.filter((i) => isLow(i) && acted[i.id]).length,
      value: list.reduce((n, i) => n + i.stock * (i.unitCost ?? 0), 0),
    };
  }, [items, acted]);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (items ?? [])
      .filter((i) => (filter === "near" ? isNear(i) : filter === "low" ? isLow(i) : filter === "imported" ? !!i.imported : filter === "highAlert" ? isHighAlert(i) : true))
      .filter((i) => !term || `${i.name} ${i.generic ?? ""} ${i.batch} ${i.category}`.toLowerCase().includes(term));
  }, [items, filter, q]);

  const firstOut = useMemo(() => [...(items ?? [])].filter(isNear).sort((a, b) => Date.parse(a.expiry) - Date.parse(b.expiry))[0], [items]);

  const act = (item: StockItem, action: ActionId) => {
    setActed((prev) => ({ ...prev, [item.id]: { action, at: new Date().toISOString() } }));
    if (isNear(item)) useGame.getState().track("stock.expiryAction");
    useDemo.getState().addAudit({ action: "acknowledged", targetId: item.id, target: `Stock alert · ${item.name}`, sources: ["Pharmacy stock register"], note: `${ACTIONS[action].done} (batch ${item.batch})` });
    toast({ kind: "info", title: ACTIONS[action].done, body: ACTIONS[action].toast(item) });
  };

  const filters: [Filter, string, number][] = [
    ["all", "All items", counts.all],
    ["near", "Expiring in 90 days", counts.near],
    ["low", "Running low", counts.low],
    ["imported", "Imported devices", counts.imported],
    ["highAlert", "High-alert", counts.highAlert],
  ];

  return (
    <div>
      <PageHeader
        title="Stock & expiry"
        description="One list for the main pharmacy, cold room and device stores. Vaidya watches days of cover and expiry dates, and tells you which items need a decision today."
        actions={<SourceChips citations={[cite("nabh-mom", "MOM 8")]} label="90-day rule" />}
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Expiring within 90 days" value={counts.near || "–"} sub={`${inr(counts.nearValue)} of stock · ${counts.nearActed} acted on`} icon={Hourglass} tone="warning" hint="Items whose earliest batch expires within 90 days. The medicines standard asks for these to be listed every month and used first, moved or returned." />
        <StatTile label="Likely to run out within 7 days" value={counts.low || "–"} sub={`At today's rate of use · ${counts.lowActed} reordered`} icon={TrendingDown} tone="danger" hint="Days of cover = stock in hand ÷ average daily use over the last 14 days." />
        <StatTile label="Imported devices" value={counts.imported || "–"} sub="Tracked with the imports desk" icon={Globe} tone="info" />
        <StatTile
          label="Stock value on shelves"
          value={
            <span className="flex items-center gap-2">
              {inr(counts.value, { compact: true })} <Illustrative />
            </span>
          }
          sub={`${counts.all} items in this view`}
          icon={PackageSearch}
          tone="brand"
        />
      </div>

      {firstOut && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-brand/25 bg-brand-soft/40 px-4 py-3" data-testid="fefo-hint">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
            <ListOrdered aria-hidden className="size-4" />
          </span>
          <p className="min-w-0 flex-1 text-[13px] leading-relaxed text-foreground">
            <span className="font-semibold">First expiry, first out.</span> Pick batch <span className="tabular font-medium">{firstOut.batch}</span> of {firstOut.name} first: it expires in {daysTo(firstOut.expiry)} days ({fmtDate(firstOut.expiry)}). Rows marked “Pick first” have an earlier batch on the shelf.
          </p>
          <Button variant="outline" size="lg" onClick={() => setFilter("near")}>
            Show expiring items
          </Button>
        </div>
      )}

      <Panel flush data-testid="stock-table">
        <div className="flex flex-wrap items-center gap-2 border-b border-border/70 px-4 py-3">
          <div className="flex flex-wrap gap-1" role="tablist" aria-label="Filter stock">
            {filters.map(([id, label, n]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={filter === id}
                data-filter={id}
                onClick={() => setFilter(id)}
                className={cn("rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors", filter === id ? "bg-brand-soft text-brand-strong" : "text-muted-foreground hover:bg-muted")}
              >
                {label} <span className="tabular opacity-70">{n}</span>
              </button>
            ))}
          </div>
          <div className="relative ml-auto w-full sm:w-64">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search item, generic or batch" aria-label="Search stock" className="h-8 pl-8 text-[13px]" />
          </div>
        </div>

        {!items ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <p className="px-4 py-12 text-center text-sm text-muted-foreground">No items match this search.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-4">Item</TableHead>
                <TableHead className="text-right">Stock</TableHead>
                <TableHead className="hidden text-right lg:table-cell">Reorder level</TableHead>
                <TableHead>Days of cover</TableHead>
                <TableHead>Expiry</TableHead>
                <TableHead className="hidden xl:table-cell">Batch</TableHead>
                <TableHead className="hidden 2xl:table-cell">Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-4 text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((i) => {
                const d = daysTo(i.expiry);
                const c = cover(i);
                const near = isNear(i);
                const low = isLow(i);
                const done = acted[i.id];
                const sug = suggested(i);
                const coverTone = low ? "bg-danger" : c < 14 ? "bg-warning" : "bg-success";
                return (
                  <TableRow key={i.id} data-testid="stock-row" data-item={i.id} data-near={near} data-low={low}>
                    <TableCell className="max-w-[20rem] py-2.5 pl-4 whitespace-normal">
                      <p className="flex flex-wrap items-center gap-x-2 text-[13px] font-medium text-foreground">
                        {i.name}
                        {i.imported && (
                          <span className="inline-flex items-center gap-1 rounded border border-info/30 bg-info-soft px-1.5 py-px text-[10px] font-medium text-info">
                            <Globe aria-hidden className="size-2.5" /> Imported
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {i.generic ? `${i.generic} · ` : ""}
                        {i.category}
                        <span className="xl:hidden"> · batch {i.batch}</span>
                      </p>
                    </TableCell>
                    <TableCell className="tabular text-right text-[13px]">
                      <span className="font-medium">{num(i.stock)}</span> <span className="text-[11px] text-muted-foreground">{i.unit}</span>
                    </TableCell>
                    <TableCell className="tabular hidden text-right text-[13px] text-muted-foreground lg:table-cell">{num(i.reorderLevel)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span aria-hidden className="h-1.5 w-14 overflow-hidden rounded-full bg-muted">
                          <span className={cn("block h-full rounded-full", coverTone)} style={{ width: `${Math.min(100, (c / 30) * 100)}%` }} />
                        </span>
                        <span className={cn("tabular text-[13px]", low ? "font-semibold text-danger" : "text-foreground")}>{c >= 60 ? "60+" : c.toFixed(c < 10 ? 1 : 0)} d</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className={cn("tabular text-[13px]", near && "font-medium text-warning")}>{fmtDate(i.expiry)}</p>
                      {near && <p className="tabular text-[11px] text-muted-foreground">in {d} days</p>}
                    </TableCell>
                    <TableCell className="tabular hidden text-xs text-muted-foreground xl:table-cell">{i.batch}</TableCell>
                    <TableCell className="hidden text-xs text-muted-foreground 2xl:table-cell">{i.location}</TableCell>
                    <TableCell>
                      {done ? (
                        <motion.span initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="inline-flex">
                          <StatusPill tone={ACTIONS[done.action].tone} icon={Check}>
                            {ACTIONS[done.action].done}
                          </StatusPill>
                        </motion.span>
                      ) : low ? (
                        <StatusPill tone="danger" icon={TrendingDown}>
                          Running low
                        </StatusPill>
                      ) : near ? (
                        <span className="flex flex-col items-start gap-1">
                          <StatusPill tone="warning" icon={Hourglass}>
                            Near expiry
                          </StatusPill>
                          <span className="text-[10.5px] font-medium text-brand">Pick first</span>
                        </span>
                      ) : (
                        <StatusPill tone="success">Healthy</StatusPill>
                      )}
                    </TableCell>
                    <TableCell className="pr-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        {sug && !done && (
                          <Button size="sm" onClick={() => act(i, sug)} data-testid="stock-suggested">
                            {sug === "transfer" ? "Transfer" : sug === "return" ? "Return" : ACTIONS[sug].label}
                          </Button>
                        )}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="sm" variant="outline" aria-label={`Actions for ${i.name}`} data-testid="stock-actions">
                              {!sug || done ? "Actions" : null} <ChevronDown />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-60">
                            <DropdownMenuLabel className="text-[11px] text-muted-foreground">Batch {i.batch}</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {(Object.keys(ACTIONS) as ActionId[]).map((a) => {
                              const A = ACTIONS[a];
                              return (
                                <DropdownMenuItem key={a} onSelect={() => act(i, a)} data-action={a}>
                                  <A.icon /> {A.label}
                                </DropdownMenuItem>
                              );
                            })}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 px-4 py-2.5 text-[11px] text-muted-foreground">
          <span>
            Showing {rows.length} of {counts.all} items · days of cover use the last 14 days of dispensing
          </span>
          <span>Source: Hospital HIS, pharmacy stock (demo data)</span>
        </div>
      </Panel>
    </div>
  );
}
