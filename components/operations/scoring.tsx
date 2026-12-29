"use client";

// FLOW-05: scoring. The live Flow score strip, the "How points work" panel (with the two
// safety rules shown first) and the league of wards and housekeeping teams.

import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowUpRight, BedDouble, Lock, Minus, ShieldCheck, Sparkles, Timer, Trophy, X } from "lucide-react";
import { Illustrative, Meter, Panel, Sparkline, StatusPill } from "@/components/kit";
import { Icon } from "@/components/kit/icon";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { NEVER_REWARDED, XP_RULES } from "@/data/game-rules";
import { FLOW_POINTS, FLOW_POINT_RULES, FLOW_SAFETY_RULES, type FLOW_BASELINE, type LeagueRow } from "@/data/operations";
import { useQuery } from "@/lib/adapters/hooks";
import { opsApi } from "@/lib/adapters/operations";
import { cn } from "@/lib/utils";

export interface FlowStats {
  points: number;
  placements: number;
  right: number;
}

function Metric({ icon: I, label, value, sub, tone = "text-brand bg-brand-soft", children }: { icon: typeof Timer; label: string; value: React.ReactNode; sub: React.ReactNode; tone?: string; children?: React.ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 px-3.5 py-2.5">
      <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", tone)}>
        <I aria-hidden className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[11px] font-medium text-muted-foreground">{label}</p>
        <p className="flex items-baseline gap-1.5">
          <span className="tabular text-[17px] leading-tight font-semibold text-foreground">{value}</span>
          <span className="tabular truncate text-[11px] text-muted-foreground">{sub}</span>
        </p>
        {children}
      </div>
    </div>
  );
}

/** Longest current ER wait: ticks every 15 s on its own. */
function LongestWait({ since }: { since?: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(t);
  }, []);
  if (!since) return <>no one waiting</>;
  return <span suppressHydrationWarning>longest now {Math.floor((now - new Date(since).getTime()) / 60_000)} min</span>;
}

export function FlowScoreStrip({ stats, baseline, held, needsHold, longestWaitSince }: { stats: FlowStats; baseline: typeof FLOW_BASELINE; held: number; needsHold: number; longestWaitSince?: string }) {
  const placements = baseline.placementsToday + stats.placements;
  const right = baseline.rightFirstTime + stats.right;
  const pct = Math.round((right / placements) * 100);
  return (
    <section className="relative rounded-xl border border-border bg-card shadow-[0_1px_2px_rgb(15_60_60/0.04)]" aria-label="Flow score today" data-testid="flow-score">
      <div className="grid grid-cols-2 divide-border/70 md:grid-cols-3 xl:grid-cols-5 xl:divide-x">
        <Metric icon={Trophy} label="Flow points today" value={<span data-testid="flow-points">{baseline.pointsToday + stats.points}</span>} sub="team total" tone="bg-xp-soft text-xp" />
        <Metric icon={BedDouble} label="Right bed first time" value={`${pct}%`} sub={`${right} of ${placements} placements`} tone={pct >= 90 ? "bg-success-soft text-success" : "bg-warning-soft text-warning"} />
        <Metric icon={Timer} label="ER bed wait (median)" value={`${baseline.medianErWaitMins} min`} sub={<LongestWait since={longestWaitSince} />} tone="bg-success-soft text-success">
          <span className="sr-only">Target {baseline.erWaitTargetMins} minutes</span>
        </Metric>
        <Metric icon={Lock} label="Post-op beds held" value={<span data-testid="held-count">{`${held} of ${needsHold}`}</span>} sub={held === needsHold ? "all OT cases covered" : `${needsHold - held} still to hold`} tone={held === needsHold ? "bg-success-soft text-success" : "bg-warning-soft text-warning"} />
        <Metric icon={Sparkles} label="Bed turnaround" value={`${baseline.turnaroundMins} min`} sub={`target ${baseline.turnaroundTargetMins} · checklist 97%`} tone="bg-success-soft text-success" />
      </div>
      <Illustrative className="absolute -top-2 right-3 bg-card" />
    </section>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* How points work                                                                            */
/* ----------------------------------------------------------------------------------------- */

export function HowPointsWork({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="gap-0 overflow-y-auto data-[side=right]:sm:max-w-md" data-testid="points-panel">
        <SheetHeader className="border-b border-border/70">
          <SheetTitle>How points work in Flow Master</SheetTitle>
          <SheetDescription>Points reward getting the flow right for the patient. They never reward moving patients faster or out of turn.</SheetDescription>
        </SheetHeader>

        <div className="space-y-5 p-4">
          <section aria-label="Safety rules" className="rounded-xl border border-danger/30 bg-danger-soft/50 p-3.5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <ShieldCheck aria-hidden className="size-4 text-danger" />
              Safety rules the game cannot break
            </h3>
            <ul className="mt-2.5 space-y-2.5">
              {FLOW_SAFETY_RULES.map((r) => (
                <li key={r.title} className="flex gap-2.5">
                  <Lock aria-hidden className="mt-0.5 size-3.5 shrink-0 text-danger" />
                  <div>
                    <p className="text-[13px] font-semibold text-foreground">{r.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{r.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section aria-label="Points">
            <h3 className="text-sm font-semibold">Flow points are given for</h3>
            <ul className="mt-2 divide-y divide-border/70 rounded-xl border border-border">
              {FLOW_POINT_RULES.map((r) => (
                <li key={r.id} className="flex items-start gap-3 px-3 py-2.5">
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                    <Icon name={r.icon} className="size-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold">{r.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{r.detail}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">Earned by: {r.who}</p>
                  </div>
                  <span className="tabular shrink-0 rounded-full bg-xp-soft px-2 py-0.5 text-[11px] font-semibold text-xp">+{FLOW_POINTS[r.id]}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Flow points add up to the ward, housekeeping and hospital flow scores. Your own XP grows by a small fixed amount (+{XP_RULES.careAction.xp} XP, once per patient or OT case) when you confirm a right-bed placement or hold a post-op bed, and through the missions.
            </p>
          </section>

          <section aria-label="Never rewarded">
            <h3 className="text-sm font-semibold">Never rewarded</h3>
            <ul className="mt-2 space-y-1.5">
              {NEVER_REWARDED.map((t) => (
                <li key={t} className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                  <X aria-hidden className="mt-0.5 size-3.5 shrink-0 text-danger" />
                  {t}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* League                                                                                     */
/* ----------------------------------------------------------------------------------------- */

const trendIcon = { up: ArrowUpRight, down: ArrowDownRight, flat: Minus } as const;
const trendTone = { up: "text-success", down: "text-danger", flat: "text-muted-foreground" } as const;
const trendWord = { up: "Up on last week", down: "Down on last week", flat: "Same as last week" } as const;

function LeagueList({ rows }: { rows: LeagueRow[] }) {
  return (
    <ol className="divide-y divide-border/70">
      {rows.map((r, i) => {
        const T = trendIcon[r.trend];
        return (
          <li key={r.name} className="flex items-center gap-3 px-4 py-2">
            <span className={cn("tabular grid size-5 shrink-0 place-items-center rounded-md text-[11px] font-semibold", i === 0 ? "bg-xp-soft text-xp" : "bg-muted text-muted-foreground")}>{i + 1}</span>
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline gap-1.5">
                <span className="truncate text-[13px] font-medium">{r.name}</span>
                <span className="truncate text-[11px] text-muted-foreground">{r.detail}</span>
              </p>
              <p className="truncate text-[11px] text-muted-foreground">{r.metric}</p>
            </div>
            <div className="w-16 shrink-0">
              <Meter value={r.score} tone={r.score >= 85 ? "success" : r.score >= 75 ? "brand" : "warning"} label={`${r.name} flow score`} />
            </div>
            <span className="tabular w-6 shrink-0 text-right text-[13px] font-semibold">{r.score}</span>
            <T aria-label={trendWord[r.trend]} className={cn("size-3.5 shrink-0", trendTone[r.trend])} />
          </li>
        );
      })}
    </ol>
  );
}

export function FlowLeague() {
  const league = useQuery("ops:league", () => opsApi.league());
  if (!league) return null;
  const w = league.weekly;
  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)]" data-testid="flow-league">
      <Panel title="Hospital flow score" description="This week, shown to leadership" action={<Illustrative />}>
        <div className="flex items-end gap-3">
          <span className="tabular text-4xl leading-none font-semibold tracking-tight">{w.score}</span>
          <StatusPill tone="success" icon={ArrowUpRight} className="mb-0.5">
            +{w.score - w.lastWeek} on last week
          </StatusPill>
        </div>
        <Sparkline data={w.history} className="mt-3" height={44} />
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Built from five things: right bed first time, post-op beds held, ER bed wait against target, bed turnaround, and paperwork ready before noon.</p>
      </Panel>
      <Panel title="Ward league" description="Flow metrics, this week" flush action={<Illustrative />}>
        <LeagueList rows={league.wards} />
      </Panel>
      <Panel title="Housekeeping league" description="Turnaround with the cleaning checklist complete" flush action={<Illustrative />}>
        <LeagueList rows={league.housekeeping} />
      </Panel>
    </div>
  );
}
