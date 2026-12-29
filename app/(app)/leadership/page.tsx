"use client";

// Leadership dashboard: LEAD-01 hospital AI level, LEAD-02 value tiles, LEAD-03 adoption by
// cohort, LEAD-04 department league, LEAD-05 governance, LEAD-06 knowledge and sources.

import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, CircleAlert, Database, Flag, Globe, ScrollText, ShieldCheck, TrendingUp, UserRoundX } from "lucide-react";
import { auditMeta } from "@/components/ai/history-drawer";
import { LevelBadge } from "@/components/game/bits";
import { LeagueTable } from "@/components/game/league";
import { EngineLabel, Illustrative, PageHeader, Panel, Sparkline, StatTile, StatusPill } from "@/components/kit";
import { MaturityRadar } from "@/components/leadership/radar";
import { usePersona } from "@/components/shell/app-shell";
import { Button } from "@/components/ui/button";
import { adoption, aiRegister, flaggedErrors, maturity, riskNote, valueTiles } from "@/data/leadership";
import { HOSPITAL, cohortLabels } from "@/data/personas";
import { crawl } from "@/lib/adapters/crawl";
import { data } from "@/lib/adapters/data";
import { useQuery } from "@/lib/adapters/hooks";
import { knowledge } from "@/lib/adapters/knowledge";
import { fmtDate, num, timeAgo } from "@/lib/format";
import { useDemo } from "@/lib/store/demo";
import { cn } from "@/lib/utils";

const riskTone = { Low: "success", Medium: "warning", High: "danger" } as const;

function Adoption() {
  const seg = [
    ["Approved as drafted", "bg-chart-1"],
    ["Edited, then approved", "bg-chart-3"],
    ["Rejected", "bg-chart-2"],
  ] as const;
  return (
    <Panel
      title="Adoption by cohort"
      description="Weekly active users, and what staff did with AI drafts this week (share of each cohort's drafts)."
      action={<Illustrative />}
      flush
      data-testid="adoption"
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-border/60 px-4 py-2.5 text-xs text-muted-foreground">
        {seg.map(([l, c]) => (
          <span key={l} className="flex items-center gap-1.5">
            <span className={cn("size-2.5 rounded-[3px]", c)} /> {l}
          </span>
        ))}
        <span className="ml-auto flex items-center gap-1.5 text-success">
          <ShieldCheck className="size-3.5" /> Edits and rejections are a good sign: staff are checking
        </span>
      </div>
      <table className="w-full text-[13px]">
        <thead>
          <tr className="border-b border-border/60 text-left text-[11px] tracking-wide text-muted-foreground uppercase">
            <th className="px-4 py-2 font-medium">Cohort</th>
            <th className="px-2 py-2 font-medium">Weekly active</th>
            <th className="w-[42%] px-2 py-2 font-medium">AI drafts this week</th>
            <th className="px-4 py-2 text-right font-medium">Checked</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {adoption.map((r) => {
            const total = r.approved + r.edited + r.rejected;
            const checked = Math.round(((r.edited + r.rejected) / total) * 100);
            const active = Math.round((r.wau / r.staff) * 100);
            return (
              <tr key={r.cohort}>
                <td className="px-4 py-2.5 font-medium">{cohortLabels[r.cohort]}</td>
                <td className="px-2 py-2.5">
                  <span className="tabular font-medium">{r.wau}</span>
                  <span className="tabular text-muted-foreground"> / {r.staff}</span>
                  <span className={cn("tabular ml-2 text-[11px]", active >= 80 ? "text-success" : "text-muted-foreground")}>{active}%</span>
                </td>
                <td className="px-2 py-2.5">
                  <div className="flex items-center gap-2">
                    <div className="flex h-2.5 flex-1 gap-0.5" title={`${num(r.approved)} approved · ${num(r.edited)} edited · ${num(r.rejected)} rejected`}>
                      <div className="flex h-full gap-0.5" style={{ width: "100%" }}>
                        <span className="h-full rounded-l-[3px] bg-chart-1" style={{ flex: r.approved }} />
                        <span className="h-full bg-chart-3" style={{ flex: r.edited }} />
                        <span className="h-full rounded-r-[3px] bg-chart-2" style={{ flex: r.rejected }} />
                      </div>
                    </div>
                    <span className="tabular w-36 shrink-0 text-[11px] text-muted-foreground">
                      {num(r.approved)} · {num(r.edited)} · {num(r.rejected)}
                    </span>
                  </div>
                </td>
                <td className="tabular px-4 py-2.5 text-right font-medium">{checked}%</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Panel>
  );
}

export default function LeadershipPage() {
  const persona = usePersona();
  const docs = useQuery("docs", () => knowledge.listDocs());
  const jobs = useQuery("crawl-jobs", () => crawl.jobs());
  const audit = useDemo((s) => s.audit);
  const liveFlags = audit.filter((e) => e.action === "flagged").slice(0, 3);
  const unowned = aiRegister.filter((r) => !r.owner).length;
  const lastDoc = docs?.map((d) => d.updatedAt).sort().at(-1);
  const lastCrawl = jobs?.map((j) => j.lastRun).sort().at(-1);
  const changes = jobs?.reduce((n, j) => n + (j.changesFound ?? 0), 0) ?? 0;

  return (
    <>
      <PageHeader eyebrow={`${fmtDate(new Date().toISOString())} · ${HOSPITAL.name}`} title={`Good morning, ${persona.name.replace(/^Dr /, "Dr ")}`} description="Is AI being used, is it being checked, and what is it returning to patients and the hospital?" actions={<Illustrative>Illustrative figures</Illustrative>} />

      {/* LEAD-01 */}
      <Panel bodyClassName="p-0" data-testid="maturity">
        <div className="grid items-center gap-2 lg:grid-cols-[1fr_1.1fr]">
          <div className="p-6">
            <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Hospital AI level</p>
            <div className="mt-3 flex items-center gap-4">
              <LevelBadge level={maturity.level} size="lg" />
              <div>
                <p className="text-2xl font-semibold tracking-tight">
                  Level {maturity.level} of 5 · {maturity.title}
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">{maturity.blurb}</p>
              </div>
            </div>
            <ol className="mt-5 flex gap-1.5" aria-label="Maturity levels">
              {[1, 2, 3, 4, 5].map((l) => (
                <li key={l} className={cn("h-1.5 flex-1 rounded-full", l <= maturity.level ? "bg-brand" : "bg-muted")} />
              ))}
            </ol>
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-brand/25 bg-brand-soft/50 p-4">
              <TrendingUp className="mt-0.5 size-4 shrink-0 text-brand" />
              <p className="text-[13px] leading-relaxed">
                <span className="font-semibold">To reach level {maturity.nextLevel} ({maturity.nextTitle}): </span>
                {maturity.toNext}
              </p>
            </div>
            <ul className="mt-4 grid gap-x-5 gap-y-2 sm:grid-cols-2">
              {maturity.dimensions.map((d) => (
                <li key={d.name} className="text-xs" title={d.note}>
                  <div className="flex items-baseline justify-between">
                    <span className="font-medium">{d.name}</span>
                    <span className="tabular text-muted-foreground">{d.score.toFixed(1)} / 5</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-muted">
                    <div className={cn("h-full rounded-full", d.score < 2.5 ? "bg-warning" : "bg-brand")} style={{ width: `${(d.score / 5) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-border/70 p-4 lg:border-t-0 lg:border-l">
            <div className="flex items-center justify-center gap-5 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 rounded-full bg-chart-1" /> Today
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-4 border-t-[1.5px] border-dashed border-muted-foreground" /> Needed for level 3
              </span>
            </div>
            <MaturityRadar dimensions={maturity.dimensions} />
          </div>
        </div>
      </Panel>

      {/* LEAD-02 */}
      <h2 className="mt-8 mb-3 text-sm font-semibold">Value this month</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5" data-testid="value-tiles">
        {valueTiles.map((t) => (
          <StatTile key={t.id} label={t.label} value={t.value} sub={t.sub} hint={t.how}>
            <Sparkline data={t.series} tone={t.tone} className="mt-3" height={34} />
            <p className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
              <span>12 weeks</span>
              <span className="font-medium text-foreground/80">{t.delta}</span>
            </p>
          </StatTile>
        ))}
      </div>

      {/* LEAD-03 + LEAD-04 */}
      <div className="mt-6 grid items-start gap-5 xl:grid-cols-[1.35fr_1fr]">
        <Adoption />
        <div>
          <LeagueTable limit={8} compact />
          <Link href="/league" className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline">
            Full league table <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>

      {/* LEAD-05 */}
      <h2 className="mt-8 mb-3 flex items-center gap-2 text-sm font-semibold">
        <ShieldCheck className="size-4 text-brand" /> Governance
      </h2>
      <Panel
        title="AI register"
        description={`Every AI use in the hospital, its purpose, sources, owner and risk level. ${aiRegister.length} uses; ${unowned} have no named owner yet.`}
        action={
          <StatusPill tone={unowned ? "warning" : "success"} icon={unowned ? UserRoundX : ShieldCheck}>
            {aiRegister.length - unowned} of {aiRegister.length} owned
          </StatusPill>
        }
        flush
        data-testid="ai-register"
      >
        <div className="scrollbar-thin overflow-x-auto">
          <table className="w-full min-w-[60rem] text-[13px]">
            <thead>
              <tr className="border-b border-border/60 text-left text-[11px] tracking-wide text-muted-foreground uppercase">
                <th className="px-4 py-2 font-medium">AI use</th>
                <th className="px-2 py-2 font-medium">Purpose</th>
                <th className="px-2 py-2 font-medium">Sources</th>
                <th className="px-2 py-2 font-medium">Owner</th>
                <th className="px-2 py-2 font-medium">Risk</th>
                <th className="px-4 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 align-top">
              {aiRegister.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-2.5">
                    <p className="font-medium">{r.feature}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <span className="font-mono">{r.id}</span>
                      {r.engine && <EngineLabel engine={r.engine as "TradeGuard" | "Dwarpal"} />}
                    </p>
                  </td>
                  <td className="max-w-xs px-2 py-2.5 leading-snug text-foreground/85">{r.purpose}</td>
                  <td className="max-w-44 px-2 py-2.5 text-xs leading-snug text-muted-foreground">{r.sources}</td>
                  <td className="px-2 py-2.5 text-xs">
                    {r.owner ?? (
                      <StatusPill tone="warning" icon={UserRoundX}>
                        No owner
                      </StatusPill>
                    )}
                  </td>
                  <td className="px-2 py-2.5">
                    <StatusPill tone={riskTone[r.risk]}>{r.risk}</StatusPill>
                  </td>
                  <td className="px-4 py-2.5 text-xs whitespace-nowrap">
                    <p className={cn("font-medium", r.status === "Shadow mode" && "text-muted-foreground")}>{r.status}</p>
                    <p className="text-[11px] text-muted-foreground">Reviewed {timeAgo(r.lastReview)}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-border/60 bg-surface/60 px-4 py-2.5 text-[11.5px] leading-relaxed text-muted-foreground">{riskNote}</p>
      </Panel>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-2">
        <Panel
          title={
            <span className="flex items-center gap-2">
              <Flag className="size-4 text-danger" /> Latest flagged AI errors
            </span>
          }
          description="Staff flagged these. Each flag earns the most XP in the game, because it makes the AI safer."
          flush
          data-testid="flagged-errors"
        >
          <ul className="divide-y divide-border/60">
            {liveFlags.map((e) => (
              <li key={e.id} className="flex items-start gap-3 px-4 py-3">
                <CircleAlert className="mt-0.5 size-4 shrink-0 text-danger" />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium">{e.target ?? e.targetId}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-foreground/80">{e.note}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {e.actor} · {cohortLabels[e.cohort]} · {timeAgo(e.at)}
                  </p>
                </div>
                <StatusPill tone="info">Just in</StatusPill>
              </li>
            ))}
            {flaggedErrors.slice(0, 5 - Math.min(liveFlags.length, 2)).map((f) => (
              <li key={f.id} className="flex items-start gap-3 px-4 py-3">
                <CircleAlert className="mt-0.5 size-4 shrink-0 text-danger" />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium">
                    {f.feature} <span className="font-normal text-muted-foreground">· {f.reason}</span>
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-foreground/80">{f.detail}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {f.by} · {cohortLabels[f.cohort]} · {timeAgo(f.at)}
                  </p>
                </div>
                <StatusPill tone={f.status === "Under review" ? "warning" : "success"}>{f.status}</StatusPill>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="space-y-5">
          <Panel
            title={
              <span className="flex items-center gap-2">
                <ScrollText className="size-4 text-brand" /> Audit log
              </span>
            }
            description="Every AI suggestion, edit, approval and rejection, with user, time, model and sources."
          >
            <div className="flex flex-wrap items-center gap-2">
              {(["approved", "edited", "rejected", "flagged"] as const).map((a) => {
                const m = auditMeta[a];
                return (
                  <StatusPill key={a} tone={m.tone} icon={m.icon}>
                    {audit.filter((e) => e.action === a).length} {m.label.toLowerCase()}
                  </StatusPill>
                );
              })}
            </div>
            <Button asChild className="mt-4" size="lg" data-testid="open-audit">
              <Link href="/leadership/audit">
                Open the full audit log <ArrowUpRight />
              </Link>
            </Button>
          </Panel>

          {/* LEAD-06 */}
          <Panel title="Knowledge and sources" description="What every answer and draft in Vaidya is built from." data-testid="knowledge-sources">
            <ul className="grid gap-3 sm:grid-cols-3">
              {[
                { href: "/knowledge", icon: BookOpen, label: "Knowledge hub", value: docs ? `${docs.length} documents` : "…", sub: lastDoc ? `Updated ${timeAgo(lastDoc)}` : "" },
                { href: "/sources", icon: Database, label: "Hospital database", value: `${data.source.tables.length} tables`, sub: `Synced ${timeAgo(data.source.lastSync)}` },
                { href: "/sources", icon: Globe, label: "Web crawler", value: jobs ? `${jobs.length} sites watched` : "…", sub: lastCrawl ? `${changes} changes · ran ${timeAgo(lastCrawl)}` : "" },
              ].map((x) => (
                <li key={x.label}>
                  <Link href={x.href} className="group block rounded-xl border border-border p-3.5 transition-colors hover:border-brand/40 hover:bg-brand-soft/30">
                    <x.icon className="size-4 text-brand" />
                    <p className="mt-2 text-xs text-muted-foreground">{x.label}</p>
                    <p className="text-[15px] font-semibold tracking-tight">{x.value}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{x.sub}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
