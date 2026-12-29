"use client";

// STOCK-01: Shelf map. Every item is a tile, grouped by store and marked healthy, low, near expiry
// or expired (icon + word, never colour alone). A tile opens stock, forecast, batches and actions.

import { useMemo, useState } from "react";
import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowLeftRight, Ban, Check, CircleCheck, Hourglass, ShieldCheck, ShoppingCart, TrendingDown, Undo2, type LucideIcon } from "lucide-react";
import { Field, Illustrative, Panel, StatusPill, toneText, type Tone } from "@/components/kit";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { STORES, type ShelfItem, type ShelfStatus } from "@/data/stores";
import { useQuery } from "@/lib/adapters/hooks";
import { storesApi } from "@/lib/adapters/stores";
import { fmtDate, inr, num } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";

export type ShelfAction = "reorder" | "transfer" | "return";
export type ShelfActed = Record<string, { action: ShelfAction; at: string; detail: string }>;

export const STATUS_META: Record<ShelfStatus, { label: string; tone: Tone; icon: LucideIcon; tile: string; mark: string; meaning: string }> = {
  healthy: { label: "Healthy", tone: "success", icon: CircleCheck, tile: "border-border bg-card", mark: "bg-success-soft text-success", meaning: "Above par level, no batch expiring soon" },
  low: { label: "Low", tone: "warning", icon: TrendingDown, tile: "border-warning/40 bg-warning-soft/50", mark: "bg-warning-soft text-warning", meaning: "Below par level: reorder" },
  near: { label: "Near expiry", tone: "info", icon: Hourglass, tile: "border-info/40 bg-info-soft/50", mark: "bg-info-soft text-info", meaning: "A batch expires within 60 days: move it or return it" },
  expired: { label: "Expired", tone: "danger", icon: Ban, tile: "border-danger/40 bg-danger-soft/50", mark: "bg-danger-soft text-danger", meaning: "An expired batch is on the shelf: remove and return" },
};

const ACTION_META: Record<ShelfAction, { label: string; done: string; icon: LucideIcon }> = {
  reorder: { label: "Reorder", done: "Reorder raised", icon: ShoppingCart },
  transfer: { label: "Transfer", done: "Transfer booked", icon: ArrowLeftRight },
  return: { label: "Return to vendor", done: "Return raised", icon: Undo2 },
};

const suggestedFor: Record<ShelfStatus, ShelfAction | null> = { healthy: null, low: "reorder", near: "transfer", expired: "return" };
const DAY = 24 * 60 * 60 * 1000;
const daysTo = (iso: string) => Math.round((Date.parse(iso) - Date.now()) / DAY);
const coverDays = (i: ShelfItem) => (i.dailyUse > 0 ? i.stock / i.dailyUse : Infinity);

export function ShelfMap() {
  const items = useQuery("stores:shelf", () => storesApi.shelf());
  const [acted, setActed] = useShared<ShelfActed>("stores:shelfActions", {});
  const [filter, setFilter] = useState<ShelfStatus | "all">("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const c: Record<ShelfStatus, number> = { healthy: 0, low: 0, near: 0, expired: 0 };
    for (const i of items ?? []) c[i.status] += 1;
    return c;
  }, [items]);
  const open = items?.find((i) => i.id === openId);
  const needAction = (items ?? []).filter((i) => i.status !== "healthy");
  const cleared = needAction.filter((i) => acted[i.id]).length;

  const act = (item: ShelfItem, action: ShelfAction, detail: string) => {
    const first = !acted[item.id];
    setActed((prev) => ({ ...prev, [item.id]: { action, at: new Date().toISOString(), detail } }));
    if (first && item.status !== "healthy") useGame.getState().track("stock.redCleared");
    useDemo.getState().addAudit({ action: "acknowledged", targetId: item.id, target: `Shelf tile · ${item.name}`, sources: ["Stores stock register"], note: `${ACTION_META[action].done}: ${detail}` });
    toast({ kind: "info", title: ACTION_META[action].done, body: detail });
  };

  if (!items) return <Skeleton className="h-96 w-full rounded-xl" />;

  return (
    <div className="space-y-4" data-testid="shelf-map">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card px-4 py-3">
        <span className="mr-1 text-xs font-medium text-muted-foreground">Show</span>
        <FilterChip active={filter === "all"} onClick={() => setFilter("all")}>
          All <span className="tabular text-muted-foreground">{items.length}</span>
        </FilterChip>
        {(Object.keys(STATUS_META) as ShelfStatus[]).map((s) => {
          const m = STATUS_META[s];
          return (
            <FilterChip key={s} active={filter === s} onClick={() => setFilter(filter === s ? "all" : s)} title={m.meaning}>
              <span className={cn("grid size-4 place-items-center rounded", m.mark)}>
                <m.icon aria-hidden className="size-3" />
              </span>
              {m.label} <span className="tabular text-muted-foreground">{counts[s]}</span>
            </FilterChip>
          );
        })}
        <span className="ml-auto text-xs text-muted-foreground">
          <span className="tabular font-medium text-foreground">{cleared}</span> of <span className="tabular">{needAction.length}</span> tiles that need a decision are dealt with
        </span>
      </div>

      {STORES.map((store) => {
        const all = items.filter((i) => i.store === store.id);
        const list = all.filter((i) => filter === "all" || i.status === filter);
        const flagged = all.filter((i) => i.status !== "healthy" && !acted[i.id]).length;
        return (
          <Panel
            key={store.id}
            title={store.name}
            description={`${store.blurb} · in charge: ${store.keeper}`}
            action={flagged ? <StatusPill tone="warning">{flagged} need a decision</StatusPill> : <StatusPill tone="success">All dealt with</StatusPill>}
            data-testid={`store-${store.id}`}
          >
            {list.length === 0 ? (
              <p className="py-3 text-center text-xs text-muted-foreground">No {filter !== "all" ? STATUS_META[filter].label.toLowerCase() : ""} items in this store.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                {list.map((i) => (
                  <Tile key={i.id} item={i} done={acted[i.id]?.action} onOpen={() => setOpenId(i.id)} />
                ))}
              </div>
            )}
          </Panel>
        );
      })}

      <Sheet open={!!open} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent className="w-full gap-0 overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-xl" data-testid="tile-sheet">
          {open && <TileDetail key={open.id} item={open} acted={acted[open.id]} onAct={act} storeName={STORES.find((s) => s.id === open.store)?.name ?? ""} />}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function FilterChip({ active, children, ...rest }: React.ComponentProps<"button"> & { active: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn("inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors", active ? "border-brand/40 bg-brand-soft text-brand-strong" : "border-border bg-background text-foreground hover:bg-muted")}
      {...rest}
    >
      {children}
    </button>
  );
}

function Tile({ item, done, onOpen }: { item: ShelfItem; done?: ShelfAction; onOpen: () => void }) {
  const m = STATUS_META[item.status];
  const pct = Math.min(100, (item.stock / Math.max(item.par, 1)) * 100);
  return (
    <button
      type="button"
      onClick={onOpen}
      data-testid="shelf-tile"
      data-status={item.status}
      className={cn("group flex min-h-[92px] flex-col rounded-lg border p-2.5 text-left transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", done ? "border-border bg-card" : m.tile)}
    >
      <span className="flex items-start justify-between gap-1.5">
        <span className="line-clamp-2 text-[12.5px] leading-snug font-medium text-foreground">{item.name}</span>
        <span className={cn("grid size-5 shrink-0 place-items-center rounded-md", done ? "bg-success-soft text-success" : m.mark)}>{done ? <Check aria-hidden className="size-3.5" /> : <m.icon aria-hidden className="size-3.5" />}</span>
      </span>
      <span className="mt-auto pt-2">
        <span className="tabular flex items-baseline justify-between text-[11px] text-muted-foreground">
          <span>
            <span className="text-[13px] font-semibold text-foreground">{num(item.stock)}</span> / {num(item.par)} {item.unit}
          </span>
        </span>
        <span className="mt-1 block h-1 overflow-hidden rounded-full bg-muted">
          <span className={cn("block h-full rounded-full", item.status === "low" ? "bg-warning" : "bg-muted-foreground/50")} style={{ width: `${pct}%` }} />
        </span>
        <span className={cn("mt-1.5 block text-[11px] font-medium", done ? "text-success" : item.status === "healthy" ? "text-muted-foreground" : toneText[m.tone])}>{done ? ACTION_META[done].done : m.label}</span>
      </span>
    </button>
  );
}

function TileDetail({ item, acted, onAct, storeName }: { item: ShelfItem; acted?: ShelfActed[string]; onAct: (i: ShelfItem, a: ShelfAction, detail: string) => void; storeName: string }) {
  const m = STATUS_META[item.status];
  const cover = coverDays(item);
  const suggested = suggestedFor[item.status];
  const first = item.batches[0];
  const orderQty = Math.max(item.par * 2 - item.stock, Math.round(item.par / 2));
  const [target, setTarget] = useState(item.usedBy[0]);
  const chart = item.forecast.map((f) => ({ ...f, band: [f.low, f.high] as [number, number] }));
  const inBand = item.forecast.filter((f) => f.actual !== undefined && f.actual >= f.low && f.actual <= f.high).length;

  const run = (a: ShelfAction) => {
    if (a === "reorder") onAct(item, a, `Purchase request for ${num(orderQty)} ${item.unit} sent to ${item.vendor} (about ${inr(orderQty * item.unitCost)}).`);
    else if (a === "transfer") onAct(item, a, `Batch ${first.batch} (${num(first.qty)} ${item.unit}) will move to ${target}, where it is used before it expires.`);
    else onAct(item, a, `Return note raised with ${item.vendor} for batch ${first.batch} (${num(first.qty)} ${item.unit}).`);
  };

  return (
    <>
      <SheetHeader className="border-b border-border/70 pr-12">
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill tone={m.tone} icon={m.icon}>
            {m.label}
          </StatusPill>
          {item.protective && (
            <StatusPill tone="neutral" icon={ShieldCheck}>
              Protective item
            </StatusPill>
          )}
          {acted && (
            <StatusPill tone="success" icon={Check}>
              {ACTION_META[acted.action].done}
            </StatusPill>
          )}
        </div>
        <SheetTitle className="text-base">{item.name}</SheetTitle>
        <SheetDescription>
          {storeName} · supplied by {item.vendor}
        </SheetDescription>
      </SheetHeader>

      <div className="space-y-5 p-4">
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Field label="In stock">
            <span className="tabular font-semibold">{num(item.stock)}</span> <span className="text-xs text-muted-foreground">{item.unit}</span>
          </Field>
          <Field label="Par level">
            <span className="tabular">{num(item.par)}</span>
          </Field>
          <Field label="Days of cover">
            <span className={cn("tabular", cover < 5 && "font-semibold text-warning")}>{Number.isFinite(cover) ? cover.toFixed(1) : "–"}</span>
          </Field>
          <Field label="Stock value">
            <span className="tabular">{inr(Math.round(item.stock * item.unitCost))}</span>
          </Field>
        </dl>

        {item.protective && (
          <p className="flex items-start gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
            <ShieldCheck aria-hidden className="mt-0.5 size-3.5 shrink-0 text-brand" />
            This is a protective item. How much of it the wards use is shown for information only and is never scored: nobody earns points for using less.
          </p>
        )}

        <section>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Daily use: last 7 days and forecast for the next 7</h3>
            <Illustrative />
          </div>
          <div className="h-44 rounded-lg border border-border px-1 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chart} margin={{ top: 6, right: 10, bottom: 0, left: -14 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} interval={0} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                <YAxis tickLine={false} axisLine={false} width={46} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} domain={["auto", "auto"]} />
                <Tooltip content={<ForecastTip unit={item.unit} />} cursor={{ stroke: "var(--border)" }} />
                <Area dataKey="band" name="Forecast band" type="monotone" stroke="none" fill="var(--chart-1)" fillOpacity={0.16} isAnimationActive={false} />
                <Line dataKey="mid" name="Forecast" type="monotone" stroke="var(--chart-1)" strokeWidth={2} strokeDasharray="4 3" dot={false} isAnimationActive={false} />
                <Line dataKey="actual" name="Actual use" type="monotone" stroke="var(--foreground)" strokeWidth={2} dot={{ r: 3, fill: "var(--foreground)", stroke: "var(--card)", strokeWidth: 2 }} isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded bg-foreground" /> Actual use
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-0 w-4 border-t-2 border-dashed border-chart-1" /> Forecast
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-4 rounded-sm bg-chart-1/20" /> Forecast band
            </span>
            <span className="ml-auto">
              Actual use was inside the band on <span className="tabular font-medium text-foreground">{inBand} of 7</span> days
            </span>
          </div>
        </section>

        <section>
          <h3 className="mb-2 text-sm font-semibold">Batches on the shelf</h3>
          <ul className="divide-y divide-border/70 rounded-lg border border-border">
            {item.batches.map((b, n) => {
              const d = daysTo(b.expiry);
              const tone: Tone = d < 0 ? "danger" : d <= 60 ? "info" : "neutral";
              return (
                <li key={b.batch} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5 text-[13px]">
                  <span className="tabular w-24 font-medium">{b.batch}</span>
                  <span className="tabular text-muted-foreground">
                    {num(b.qty)} {item.unit}
                  </span>
                  <span className="tabular ml-auto text-muted-foreground">Expiry {fmtDate(b.expiry)}</span>
                  <StatusPill tone={tone} icon={d < 0 ? Ban : d <= 60 ? Hourglass : null}>
                    {d < 0 ? `Expired ${-d} days ago` : d <= 60 ? `${d} days left` : n === 0 ? "Issue this batch first" : "In date"}
                  </StatusPill>
                </li>
              );
            })}
          </ul>
          <p className="mt-1.5 text-[11px] text-muted-foreground">First expiry, first out: the batch at the top is picked first.</p>
        </section>

        <section>
          <h3 className="mb-2 text-sm font-semibold">Actions</h3>
          {acted && <p className="mb-2 rounded-lg bg-success-soft px-3 py-2 text-xs leading-relaxed text-success">{acted.detail}</p>}
          <div className="space-y-2">
            <ActionRow icon={ShoppingCart} title="Reorder" text={`${num(orderQty)} ${item.unit} from ${item.vendor}, about ${inr(orderQty * item.unitCost)}`} suggested={suggested === "reorder"}>
              <Button size="lg" variant={suggested === "reorder" ? "default" : "outline"} onClick={() => run("reorder")} data-testid="act-reorder">
                Reorder
              </Button>
            </ActionRow>
            <ActionRow icon={ArrowLeftRight} title="Transfer to a ward that uses it" text={`Batch ${first.batch}, ${num(first.qty)} ${item.unit}`} suggested={suggested === "transfer"}>
              <select aria-label="Transfer to" value={target} onChange={(e) => setTarget(e.target.value)} className="h-9 max-w-40 rounded-lg border border-border bg-background px-2 text-xs">
                {item.usedBy.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
              <Button size="lg" variant={suggested === "transfer" ? "default" : "outline"} onClick={() => run("transfer")} data-testid="act-transfer">
                Transfer
              </Button>
            </ActionRow>
            <ActionRow icon={Undo2} title="Return to vendor" text={`Return note for batch ${first.batch} to ${item.vendor}`} suggested={suggested === "return"}>
              <Button size="lg" variant={suggested === "return" ? "default" : "outline"} onClick={() => run("return")} data-testid="act-return">
                Return
              </Button>
            </ActionRow>
          </div>
        </section>
      </div>
    </>
  );
}

function ActionRow({ icon: I, title, text, suggested, children }: { icon: LucideIcon; title: string; text: string; suggested: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-3 rounded-lg border px-3 py-2.5", suggested ? "border-brand/35 bg-brand-soft/40" : "border-border")}>
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
        <I aria-hidden className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-[13px] font-medium">
          {title}
          {suggested && <span className="rounded bg-brand-soft px-1.5 py-px text-[10px] font-semibold text-brand-strong">Suggested</span>}
        </p>
        <p className="text-xs text-muted-foreground">{text}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">{children}</div>
    </div>
  );
}

function ForecastTip({ active, payload, unit }: { active?: boolean; payload?: { payload: ShelfItem["forecast"][number] }[]; unit: string }) {
  const r = payload?.[0]?.payload;
  if (!active || !r) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-foreground">{r.day}</p>
      <dl className="tabular mt-1 grid grid-cols-[auto_auto] gap-x-4 gap-y-0.5 text-muted-foreground">
        {r.actual !== undefined && (
          <>
            <dt>Actual use</dt>
            <dd className="text-right font-medium text-foreground">
              {num(r.actual)} {unit}
            </dd>
          </>
        )}
        <dt>Forecast</dt>
        <dd className="text-right font-medium text-foreground">{num(r.mid)}</dd>
        <dt>Band</dt>
        <dd className="text-right">
          {num(r.low)} to {num(r.high)}
        </dd>
      </dl>
    </div>
  );
}
