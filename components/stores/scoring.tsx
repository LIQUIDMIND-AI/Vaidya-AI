"use client";

// STOCK-05: Scoring and drills. What earns points in Stock Keeper, what never does (BR-19: no
// points for using fewer protective items), the score strip, the leagues, and the
// "Monsoon dengue surge" drill: set par levels for five days and see the stock-outs avoided.

import { useState } from "react";
import { ArrowDown, ArrowRight, ArrowUp, Ban, Check, CloudRain, Minus, Play, Plus, RotateCcw, ShieldCheck, TriangleAlert } from "lucide-react";
import { Illustrative, Meter, Panel, Sparkline, StatTile, StatusPill } from "@/components/kit";
import { Icon } from "@/components/kit/icon";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { NEVER_POINTS_FOR, POINTS_FOR, type DrillItem } from "@/data/stores";
import { useQuery } from "@/lib/adapters/hooks";
import { storesApi } from "@/lib/adapters/stores";
import { inr, num } from "@/lib/format";
import { useDemo } from "@/lib/store/demo";
import { cn } from "@/lib/utils";

export function Scoring() {
  const score = useQuery("stores:score", () => storesApi.score());
  if (!score) return <Skeleton className="h-96 w-full rounded-xl" />;
  const { scoreStrip: s, storeLeague, wardIndentLeague, consumptionInfo } = score;

  return (
    <div className="space-y-4" data-testid="stores-scoring">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Expiry avoided this month" value={<span className="flex items-center gap-2">{inr(s.expiryAvoided)} <Illustrative /></span>} sub="Moved or returned before expiry" tone="success" hint="Value of near-expiry stock that was transferred to a ward that uses it, or returned to the vendor, before its expiry date.">
          <Sparkline data={s.expiryTrend} tone="success" />
        </StatTile>
        <StatTile label="Forecast accuracy" value={<span className="flex items-center gap-2">{s.forecastAccuracy}% <Illustrative /></span>} sub="Item groups inside the forecast band" tone="brand" hint="Share of item groups whose actual weekly use landed inside the forecast band.">
          <Sparkline data={s.accuracyTrend} />
        </StatTile>
        <StatTile label="Orders placed in time" value={<span className="flex items-center gap-2">{s.posOnTime}% <Illustrative /></span>} sub="Raised before the reorder level" tone="info" />
        <StatTile label="OT delays for stock" value={s.otDelaysForStock} sub="This week · weekly mission: zero" tone="success" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="What earns points" description="Points come from less waste and better planning.">
          <ul className="space-y-3">
            {POINTS_FOR.map((p) => (
              <li key={p.title} className="flex items-start gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                  <Icon name={p.icon} className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium">{p.title}</p>
                  <p className="text-xs leading-relaxed text-muted-foreground">{p.text}</p>
                </div>
                <span className="tabular shrink-0 rounded-md bg-xp-soft px-2 py-0.5 text-[11px] font-semibold text-xp">{p.points}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="What never earns points" description="Savings must come from waste and expiry, never from patient or staff safety." data-testid="never-points">
          <ul className="space-y-2">
            {NEVER_POINTS_FOR.map((t) => (
              <li key={t} className="flex items-center gap-2.5 rounded-lg border border-border px-3 py-2 text-[13px]">
                <Ban aria-hidden className="size-4 shrink-0 text-danger" />
                <span className="flex-1">{t}</span>
                <span className="tabular text-[11px] font-semibold text-muted-foreground">0 points, always</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-lg bg-muted/60 p-3">
            <p className="flex items-center gap-2 text-xs font-medium">
              <ShieldCheck aria-hidden className="size-3.5 text-brand" /> Protective-item use: shown for information only, not scored <Illustrative />
            </p>
            <dl className="mt-2 space-y-1.5">
              {consumptionInfo.map((c) => (
                <div key={c.item} className="flex items-baseline gap-2 text-xs">
                  <dt className="flex-1 text-muted-foreground">{c.item}</dt>
                  <dd className="tabular font-semibold">{c.value}</dd>
                  <dd className="w-36 text-right text-[11px] text-muted-foreground">{c.note}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Store league" description="Store against store, this month." action={<Illustrative />} flush>
          <ol className="divide-y divide-border/70">
            {storeLeague.map((r, i) => {
              const T = r.trend === "up" ? ArrowUp : r.trend === "down" ? ArrowDown : ArrowRight;
              return (
                <li key={r.team} className={cn("flex items-center gap-3 px-4 py-2.5", r.team === "Central store" && "bg-brand-soft/40")}>
                  <span className="tabular grid size-6 place-items-center rounded-full bg-muted text-[11px] font-semibold">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium">
                      {r.team}
                      {r.team === "Central store" && <span className="ml-2 text-[11px] font-normal text-muted-foreground">your store</span>}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{r.note}</p>
                  </div>
                  <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <T aria-hidden className="size-3.5" />
                    {r.trend === "up" ? "Rising" : r.trend === "down" ? "Falling" : "Steady"}
                  </span>
                  <span className="tabular w-14 text-right text-sm font-semibold">{num(r.score)}</span>
                </li>
              );
            })}
          </ol>
        </Panel>

        <Panel title="Ward indent accuracy" description="How closely each ward's indents match what it then uses." action={<Illustrative />}>
          <ul className="space-y-3">
            {wardIndentLeague.map((w) => (
              <li key={w.ward} className="grid grid-cols-[8rem_minmax(0,1fr)_2.5rem] items-center gap-3 text-[13px]">
                <span className="truncate">{w.ward}</span>
                <Meter value={w.accuracy} tone={w.accuracy >= 85 ? "success" : "warning"} label={`${w.ward} indent accuracy`} />
                <span className="tabular text-right font-medium">{w.accuracy}%</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">A ward is never ranked on how little it indents. Issuing less than a ward has asked for earns nothing.</p>
        </Panel>
      </div>

      <DengueDrill />
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Drill: Monsoon dengue surge                                                                 */
/* ------------------------------------------------------------------------------------------ */

interface DayResult {
  short: Record<string, number>;
  baseShort: Record<string, number>;
  wasteValue: number;
}

function settle(items: DrillItem[], pars: Record<string, number>, day: number): DayResult {
  const short: Record<string, number> = {};
  const baseShort: Record<string, number> = {};
  let wasteValue = 0;
  for (const it of items) {
    const need = it.demand[day];
    short[it.id] = Math.max(0, need - pars[it.id]);
    baseShort[it.id] = Math.max(0, need - it.basePar);
    wasteValue += Math.round(Math.max(0, pars[it.id] - need) * it.perishable) * it.unitCost;
  }
  return { short, baseShort, wasteValue };
}

function DengueDrill() {
  const drill = useQuery("stores:drill", () => storesApi.drill());
  const [started, setStarted] = useState(false);
  const [day, setDay] = useState(0);
  const [pars, setPars] = useState<Record<string, number>>({});
  const [results, setResults] = useState<DayResult[]>([]);

  if (!drill) return <Skeleton className="h-64 w-full rounded-xl" />;
  const items = drill.items;
  const ran = results.length > day; // today's result is in
  const finished = results.length === drill.days.length && day === drill.days.length - 1;

  const start = () => {
    setPars(Object.fromEntries(items.map((i) => [i.id, i.basePar])));
    setResults([]);
    setDay(0);
    setStarted(true);
  };
  const bump = (it: DrillItem, by: number) => setPars((p) => ({ ...p, [it.id]: Math.max(0, Math.min(it.max, p[it.id] + by * it.step)) }));
  const run = () => {
    const r = settle(items, pars, day);
    const next = [...results, r];
    setResults(next);
    if (next.length === drill.days.length) {
      const mine = next.reduce((n, d) => n + Object.values(d.short).filter((v) => v > 0).length, 0);
      const base = next.reduce((n, d) => n + Object.values(d.baseShort).filter((v) => v > 0).length, 0);
      useDemo.getState().addAudit({ action: "acknowledged", targetId: "stores:drill:dengue", target: "Drill · Monsoon dengue surge", note: `Practice run finished: ${base - mine} of ${base} stock-outs avoided` });
    }
  };

  const count = (pick: (d: DayResult) => Record<string, number>) => results.reduce((n, d) => n + Object.values(pick(d)).filter((v) => v > 0).length, 0);
  const mine = count((d) => d.short);
  const base = count((d) => d.baseShort);
  const waste = results.reduce((n, d) => n + d.wasteValue, 0);

  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          <CloudRain aria-hidden className="size-4 text-info" /> Drill: {drill.title}
        </span>
      }
      description="A practice run on made-up demand. Set the par level for each item before each day, then see what ran out. Nothing here touches real stock."
      action={
        started ? (
          <Button variant="ghost" onClick={start} data-testid="drill-restart">
            <RotateCcw /> Start again
          </Button>
        ) : (
          <StatusPill tone="neutral" icon={null}>
            5 days · about 3 minutes
          </StatusPill>
        )
      }
      data-testid="dengue-drill"
    >
      {!started ? (
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <ul className="min-w-64 flex-1 space-y-1.5 text-[13px] text-muted-foreground">
            <li>The monsoon brings a dengue wave. Demand for IV fluids, platelet kits and test kits jumps over five days.</li>
            <li>Each morning you read the news and the forecast, then raise or lower five par levels.</li>
            <li>Too low and the ward runs out. Too high and short-life kits expire on the shelf.</li>
            <li>The score card compares you with leaving every par level where it was.</li>
          </ul>
          <Button size="lg" onClick={start} data-testid="drill-start">
            <Play /> Start the drill
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <ol className="grid grid-cols-5 gap-1.5" aria-label="Drill days">
            {drill.days.map((d, i) => {
              const r = results[i];
              const shorts = r ? Object.values(r.short).filter((v) => v > 0).length : 0;
              return (
                <li key={d.label} className={cn("rounded-lg border px-2.5 py-1.5 text-xs", i === day ? "border-brand/50 bg-brand-soft/50" : "border-border", i > results.length && "opacity-50")}>
                  <p className="font-medium">{d.label}</p>
                  <p className="tabular text-[11px] text-muted-foreground">{r ? (shorts ? `${shorts} ran out` : "No stock-outs") : i === day ? "Set par levels" : "Ahead"}</p>
                </li>
              );
            })}
          </ol>

          <div className="rounded-lg border border-border bg-surface/60 px-4 py-3">
            <p className="text-[13px] font-semibold">
              {drill.days[day].label}: {drill.days[day].headline}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Forecast: </span>
              {drill.days[day].hint}
            </p>
          </div>

          <ul className="divide-y divide-border/70 rounded-lg border border-border">
            {items.map((it) => {
              const r = ran ? results[day] : undefined;
              const short = r?.short[it.id] ?? 0;
              const left = pars[it.id] - it.demand[day];
              return (
                <li key={it.id} className="grid items-center gap-x-4 gap-y-2 px-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_11rem_minmax(0,14rem)]" data-testid="drill-item">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium">{it.name}</p>
                    <p className="tabular text-[11px] text-muted-foreground">
                      Usual par {num(it.basePar)} {it.unit}
                      {day > 0 && <> · yesterday's use {num(it.demand[day - 1])}</>}
                      {it.perishable > 0 && <> · short shelf life</>}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button size="icon" variant="outline" disabled={ran} onClick={() => bump(it, -1)} aria-label={`Lower par level for ${it.name}`}>
                      <Minus />
                    </Button>
                    <span className="tabular w-20 text-center text-sm font-semibold" data-testid="drill-par">
                      {num(pars[it.id])}
                      <span className="block text-[10px] font-normal text-muted-foreground">par for today</span>
                    </span>
                    <Button size="icon" variant="outline" disabled={ran} onClick={() => bump(it, 1)} aria-label={`Raise par level for ${it.name}`}>
                      <Plus />
                    </Button>
                  </div>
                  <div className="text-xs">
                    {!r ? (
                      <span className="text-muted-foreground">Result appears when you run the day</span>
                    ) : short > 0 ? (
                      <StatusPill tone="danger" icon={TriangleAlert}>
                        Ran out: short by {num(short)} of {num(it.demand[day])}
                      </StatusPill>
                    ) : (
                      <span className="flex flex-wrap items-center gap-2">
                        <StatusPill tone="success" icon={Check}>
                          Covered: {num(it.demand[day])} used
                        </StatusPill>
                        {it.perishable > 0 && left > 0 && <span className="tabular text-[11px] text-muted-foreground">{Math.round(left * it.perishable)} expired unused</span>}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {finished ? (
            <div className="rounded-xl border border-brand/30 bg-brand-soft/40 p-4" data-testid="drill-scorecard">
              <p className="text-sm font-semibold">Score card</p>
              <dl className="mt-3 grid gap-4 sm:grid-cols-4">
                <Score label="Stock-outs avoided" value={`${Math.max(0, base - mine)} of ${base}`} note="against leaving par levels unchanged" />
                <Score label="Times an item ran out" value={String(mine)} note={`${base} if nothing had changed`} />
                <Score label="Short-life kits expired" value={inr(waste)} note="over-stock that could not be used" />
                <Score label="Verdict" value={mine === 0 && waste < 40000 ? "Well judged" : mine === 0 ? "Safe, but costly" : mine <= 3 ? "Close" : "Try again"} note={mine === 0 ? "No ward ran out on any day" : "Raise par levels a day earlier"} />
              </dl>
              <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">Drills are practice. They build the habit of reading the forecast early; they do not add to your score, and running short is never rewarded.</p>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              {ran ? (
                <Button size="lg" onClick={() => setDay(day + 1)} data-testid="drill-next">
                  Go to {drill.days[day + 1].label} <ArrowRight />
                </Button>
              ) : (
                <Button size="lg" onClick={run} data-testid="drill-run">
                  <Play /> Run {drill.days[day].label}
                </Button>
              )}
              <p className="tabular text-xs text-muted-foreground">
                So far: {mine} stock-outs · {base} if par levels had stayed the same · {inr(waste)} expired
              </p>
            </div>
          )}
        </div>
      )}
    </Panel>
  );
}

function Score({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div>
      <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{label}</dt>
      <dd className="tabular mt-0.5 text-xl font-semibold">{value}</dd>
      <dd className="text-[11px] text-muted-foreground">{note}</dd>
    </div>
  );
}
